import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateRoomCode, validateRoomCode } from '../../data/werIstEs';
import {
  buildChaseDeck,
  buildChaseOffers,
  CASHBUILDER_SECONDS,
  CASHBUILDER_STEP_VALUE,
  CHASE_BOARD_STEPS,
  FINALE_SECONDS,
  resolveChaseStep,
  simulateAiChaserCorrect,
  type ChaseDifficulty,
  type ChaseMode,
  type ChaseOffer,
} from '../../engine/gefragtGejagt';
import { formatEuro } from '../../engine/millionaire';
import {
  playCardFlip,
  playGentleMiss,
  playSuccessFanfare,
  playTimerEnd,
  playTimerTick,
  playVictoryFanfare,
  speakGerman,
  stopSpeech,
} from '../../utils/audio';
import {
  createRoomTransport,
  type PartnerDisconnectReason,
  type RoomSyncStatus,
  type RoomTransport,
} from '../../utils/roomTransport';
import { PartnerDisconnectOverlay } from '../PartnerDisconnectOverlay';

type GefragtPhase =
  | 'SETUP'
  | 'CASHBUILDER'
  | 'OFFER_PICK'
  | 'CHASE'
  | 'FINALE_CANDIDATE'
  | 'FINALE_CHASER'
  | 'RESULT';

type GefragtMessage =
  | {
      type: 'HELLO';
      senderId: string;
      name: string;
      roomCode: string;
      mode: ChaseMode;
      difficulty: ChaseDifficulty;
    }
  | {
      type: 'START_MATCH';
      senderId: string;
      seed: string;
      mode: ChaseMode;
      difficulty: ChaseDifficulty;
    }
  | {
      type: 'SYNC_STATE';
      senderId: string;
      seed: string;
      mode: ChaseMode;
      difficulty: ChaseDifficulty;
      phase: Exclude<GefragtPhase, 'SETUP'>;
      yourCandidate: boolean;
      qPtr: number;
      cbCash: number;
      secondsLeft: number;
      selectedOffer: ChaseOffer | null;
      playerPos: number;
      chaserPos: number;
      finaleTarget: number;
      chaserFinaleScore: number;
      winner: 'team' | 'chaser' | null;
    }
  | { type: 'CB_ANSWER'; senderId: string; qPtr: number; correct: boolean }
  | { type: 'CB_END'; senderId: string; cbCash: number }
  | { type: 'PICK_OFFER'; senderId: string; offer: ChaseOffer }
  | { type: 'CHASE_ANSWER'; senderId: string; qPtr: number; correct: boolean; optionIdx: number }
  | { type: 'CHASE_NEXT'; senderId: string }
  | { type: 'FIN_CAND_ANSWER'; senderId: string; qPtr: number; correct: boolean }
  | { type: 'FIN_CAND_END'; senderId: string; target: number }
  | { type: 'FIN_CHASER_TICK'; senderId: string; chaserScore: number; qPtr: number; pushbackActive: boolean }
  | { type: 'PUSHBACK_ANSWER'; senderId: string; qPtr: number; correct: boolean }
  | { type: 'REMATCH'; senderId: string; seed: string; mode: ChaseMode; difficulty: ChaseDifficulty };

export interface GefragtGejagtAppProps {
  onBackToLauncher: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function GefragtGejagtApp({
  onBackToLauncher,
  darkMode = false,
  onToggleDarkMode,
}: GefragtGejagtAppProps) {
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [playerName, setPlayerName] = useState<string>('Spieler 1');
  const [mode, setMode] = useState<ChaseMode>('duel');
  const [difficulty, setDifficulty] = useState<ChaseDifficulty>('family');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [phase, setPhase] = useState<GefragtPhase>('SETUP');

  // Connection state
  const transportRef = useRef<RoomTransport<GefragtMessage> | null>(null);
  const [syncStatus, setSyncStatus] = useState<RoomSyncStatus>('disconnected');
  const [partnerName, setPartnerName] = useState('Mitspieler');
  const [partnerRoomCode, setPartnerRoomCode] = useState<string | null>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [mySenderId, setMySenderId] = useState<string>('');
  const [assignedCandidate, setAssignedCandidate] = useState<boolean | null>(null);
  const [partnerDisconnect, setPartnerDisconnect] = useState<{
    reason: PartnerDisconnectReason;
  } | null>(null);
  const [reconnectNonce, setReconnectNonce] = useState(0);
  const [startError, setStartError] = useState<string | null>(null);

  // Match state
  const [matchSeed, setMatchSeed] = useState<string>(roomCode);
  const [qPtr, setQPtr] = useState(0);
  const [cbCash, setCbCash] = useState(0);
  const [cbTurnsDone, setCbTurnsDone] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(CASHBUILDER_SECONDS);
  const [selectedOffer, setSelectedOffer] = useState<ChaseOffer | null>(null);
  const [playerPos, setPlayerPos] = useState(3);
  const [chaserPos, setChaserPos] = useState(0);

  // Per-question chase state
  const [myChaseAns, setMyChaseAns] = useState<{ idx: number; correct: boolean } | null>(null);
  const [oppChaseAns, setOppChaseAns] = useState<{ idx: number; correct: boolean } | null>(null);
  const [chaseReveal, setChaseReveal] = useState<{
    playerCorrect: boolean;
    chaserCorrect: boolean;
    outcome: 'continue' | 'safe' | 'caught';
  } | null>(null);

  // Finale state
  const [finaleTarget, setFinaleTarget] = useState(0);
  const [chaserFinaleScore, setChaserFinaleScore] = useState(0);
  const [pushbackActive, setPushbackActive] = useState(false);
  const [winner, setWinner] = useState<'team' | 'chaser' | null>(null);
  const [lastFlash, setLastFlash] = useState<string | null>(null);

  // Refs
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const voiceRef = useRef(voiceEnabled);
  voiceRef.current = voiceEnabled;
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const partnerNameRef = useRef(partnerName);
  partnerNameRef.current = partnerName;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const diffRef = useRef(difficulty);
  diffRef.current = difficulty;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const seedRef = useRef(matchSeed);
  seedRef.current = matchSeed;
  const qPtrRef = useRef(qPtr);
  qPtrRef.current = qPtr;
  const cbCashRef = useRef(cbCash);
  cbCashRef.current = cbCash;
  const secRef = useRef(secondsLeft);
  secRef.current = secondsLeft;
  const offerRef = useRef(selectedOffer);
  offerRef.current = selectedOffer;
  const pPosRef = useRef(playerPos);
  pPosRef.current = playerPos;
  const cPosRef = useRef(chaserPos);
  cPosRef.current = chaserPos;
  const finTargetRef = useRef(finaleTarget);
  finTargetRef.current = finaleTarget;
  const cFinRef = useRef(chaserFinaleScore);
  cFinRef.current = chaserFinaleScore;
  const winnerRef = useRef(winner);
  winnerRef.current = winner;

  const iAmCandidate = useMemo(() => {
    if (assignedCandidate !== null) return assignedCandidate;
    if (!mySenderId || !partnerId) return true;
    return mySenderId < partnerId;
  }, [assignedCandidate, mySenderId, partnerId]);

  const iAmCandRef = useRef(iAmCandidate);
  iAmCandRef.current = iAmCandidate;

  const deck = useMemo(() => buildChaseDeck(matchSeed, difficulty), [matchSeed, difficulty]);
  const currentQuestion = deck.length > 0 ? deck[qPtr % deck.length] : undefined;
  const offers = useMemo(() => buildChaseOffers(cbCash), [cbCash]);

  const closeConnection = useCallback(() => {
    if (transportRef.current) {
      transportRef.current.close();
      transportRef.current = null;
    }
    setSyncStatus('disconnected');
    setPartnerRoomCode(null);
    setPartnerId(null);
  }, []);

  const beginMatch = useCallback((seed: string, nextMode: ChaseMode, nextDiff: ChaseDifficulty) => {
    setMatchSeed(seed);
    setMode(nextMode);
    setDifficulty(nextDiff);
    setQPtr(0);
    setCbCash(0);
    setCbTurnsDone(0);
    setSecondsLeft(CASHBUILDER_SECONDS);
    setSelectedOffer(null);
    setPlayerPos(3);
    setChaserPos(0);
    setMyChaseAns(null);
    setOppChaseAns(null);
    setChaseReveal(null);
    setFinaleTarget(0);
    setChaserFinaleScore(0);
    setPushbackActive(false);
    setWinner(null);
    setLastFlash(null);
    setPartnerDisconnect(null);
    setPhase('CASHBUILDER');
    playCardFlip(soundRef.current);
  }, []);

  const beginMatchRef = useRef(beginMatch);
  beginMatchRef.current = beginMatch;

  // Resolve Chase step once both answers are in (Duell) or player + AI (Koop)
  useEffect(() => {
    if (phase !== 'CHASE' || chaseReveal !== null) return;
    if (mode === 'duel') {
      if (!myChaseAns || !oppChaseAns) return;
      const candCorrect = iAmCandidate ? myChaseAns.correct : oppChaseAns.correct;
      const chaserCorrect = iAmCandidate ? oppChaseAns.correct : myChaseAns.correct;
      const res = resolveChaseStep(playerPos, chaserPos, candCorrect, chaserCorrect);
      setPlayerPos(res.nextPlayerPos);
      setChaserPos(res.nextChaserPos);
      setChaseReveal({ playerCorrect: candCorrect, chaserCorrect, outcome: res.outcome });
      if (res.outcome === 'safe') playSuccessFanfare(soundRef.current);
      else if (res.outcome === 'caught') playGentleMiss(soundRef.current);
      else playCardFlip(soundRef.current);
    } else {
      if (!myChaseAns) return;
      const aiCorrect = simulateAiChaserCorrect(matchSeed, qPtr);
      const res = resolveChaseStep(playerPos, chaserPos, myChaseAns.correct, aiCorrect);
      setPlayerPos(res.nextPlayerPos);
      setChaserPos(res.nextChaserPos);
      setChaseReveal({
        playerCorrect: myChaseAns.correct,
        chaserCorrect: aiCorrect,
        outcome: res.outcome,
      });
      if (res.outcome === 'safe') playSuccessFanfare(soundRef.current);
      else if (res.outcome === 'caught') playGentleMiss(soundRef.current);
      else playCardFlip(soundRef.current);
    }
  }, [phase, mode, myChaseAns, oppChaseAns, chaseReveal, iAmCandidate, playerPos, chaserPos, matchSeed, qPtr]);

  // Live P2P connection
  useEffect(() => {
    const check = validateRoomCode(roomCode);
    const norm = check.normalized;
    setPartnerRoomCode(null);
    setAssignedCandidate(null);
    setPartnerDisconnect(null);
    if (!check.valid) {
      closeConnection();
      return;
    }
    setSyncStatus('connecting');

    const timer = window.setTimeout(() => {
      closeConnection();
      const transport = createRoomTransport<GefragtMessage>(
        `fantasie-spielewelt-gefragt-${norm}`,
        'gg',
        (senderId) => ({
          type: 'HELLO',
          senderId,
          name: playerNameRef.current.trim() || 'Spieler',
          roomCode: norm,
          mode: modeRef.current,
          difficulty: diffRef.current,
        }),
        (st) => {
          setSyncStatus(st);
          if (st !== 'connected') {
            setPartnerRoomCode(null);
          }
        },
        (msg) => {
          if (msg.type === 'HELLO') {
            setPartnerName(msg.name || 'Mitspieler');
            setPartnerRoomCode(msg.roomCode);
            setPartnerId(msg.senderId);
            setPartnerDisconnect(null);
            if (phaseRef.current !== 'SETUP') {
              transport.send({
                type: 'SYNC_STATE',
                senderId: transport.senderId,
                seed: seedRef.current,
                mode: modeRef.current,
                difficulty: diffRef.current,
                phase: phaseRef.current,
                yourCandidate: !iAmCandRef.current,
                qPtr: qPtrRef.current,
                cbCash: cbCashRef.current,
                secondsLeft: secRef.current,
                selectedOffer: offerRef.current,
                playerPos: pPosRef.current,
                chaserPos: cPosRef.current,
                finaleTarget: finTargetRef.current,
                chaserFinaleScore: cFinRef.current,
                winner: winnerRef.current,
              });
            }
          } else if (msg.type === 'START_MATCH' || msg.type === 'REMATCH') {
            setAssignedCandidate(null);
            beginMatchRef.current(msg.seed, msg.mode, msg.difficulty);
          } else if (msg.type === 'SYNC_STATE') {
            setAssignedCandidate(msg.yourCandidate);
            setMatchSeed(msg.seed);
            setMode(msg.mode);
            setDifficulty(msg.difficulty);
            setQPtr(msg.qPtr);
            setCbCash(msg.cbCash);
            setSecondsLeft(msg.secondsLeft);
            setSelectedOffer(msg.selectedOffer);
            setPlayerPos(msg.playerPos);
            setChaserPos(msg.chaserPos);
            setFinaleTarget(msg.finaleTarget);
            setChaserFinaleScore(msg.chaserFinaleScore);
            setWinner(msg.winner);
            setPartnerDisconnect(null);
            setPhase(msg.phase);
          } else if (msg.type === 'CB_ANSWER') {
            setQPtr(msg.qPtr + 1);
            setCbTurnsDone((t) => t + 1);
            if (msg.correct) {
              setCbCash((c) => c + CASHBUILDER_STEP_VALUE);
              setLastFlash(`✅ +${formatEuro(CASHBUILDER_STEP_VALUE)}`);
              playSuccessFanfare(soundRef.current);
            } else {
              setLastFlash('❌ Falsch!');
              playGentleMiss(soundRef.current);
            }
          } else if (msg.type === 'CB_END') {
            setCbCash(msg.cbCash);
            setLastFlash(null);
            setPhase('OFFER_PICK');
          } else if (msg.type === 'PICK_OFFER') {
            setSelectedOffer(msg.offer);
            setPlayerPos(msg.offer.startPos);
            setChaserPos(0);
            setMyChaseAns(null);
            setOppChaseAns(null);
            setChaseReveal(null);
            setLastFlash(`🎯 ${partnerNameRef.current} wählte ${msg.offer.label}!`);
            setPhase('CHASE');
            playCardFlip(soundRef.current);
          } else if (msg.type === 'CHASE_ANSWER') {
            if (msg.qPtr === qPtrRef.current) {
              setOppChaseAns({ idx: msg.optionIdx, correct: msg.correct });
              setLastFlash(`⚡ ${partnerNameRef.current} hat eingeloggt!`);
              if (modeRef.current === 'coop') {
                setMyChaseAns({ idx: msg.optionIdx, correct: msg.correct });
              }
            }
          } else if (msg.type === 'CHASE_NEXT') {
            setChaseReveal(null);
            setMyChaseAns(null);
            setOppChaseAns(null);
            setQPtr((p) => p + 1);
          } else if (msg.type === 'FIN_CAND_ANSWER') {
            setQPtr(msg.qPtr + 1);
            if (msg.correct) {
              setFinaleTarget((t) => t + 1);
              setLastFlash('✅ +1 Vorsprung!');
              playSuccessFanfare(soundRef.current);
            } else {
              setLastFlash('❌ Leider falsch');
              playGentleMiss(soundRef.current);
            }
          } else if (msg.type === 'FIN_CAND_END') {
            setFinaleTarget(msg.target);
            setChaserFinaleScore(0);
            setPushbackActive(false);
            setSecondsLeft(FINALE_SECONDS);
            setLastFlash(null);
            setPhase('FINALE_CHASER');
          } else if (msg.type === 'FIN_CHASER_TICK') {
            setChaserFinaleScore(msg.chaserScore);
            setQPtr(msg.qPtr);
            setPushbackActive(msg.pushbackActive);
            if (msg.chaserScore >= finTargetRef.current && finTargetRef.current > 0) {
              setWinner('chaser');
              playGentleMiss(soundRef.current);
              setPhase('RESULT');
            }
          } else if (msg.type === 'PUSHBACK_ANSWER') {
            setPushbackActive(false);
            setQPtr(msg.qPtr + 1);
            if (msg.correct) {
              setChaserFinaleScore((s) => Math.max(0, s - 1));
              setLastFlash('🛡️ Rücksetzer! Jäger −1');
              playSuccessFanfare(soundRef.current);
            } else {
              setLastFlash('❌ Kein Rücksetzer');
              playGentleMiss(soundRef.current);
            }
          }
        },
        (reason) => {
          if (phaseRef.current !== 'SETUP') {
            setPartnerDisconnect({ reason });
          }
        },
      );
      transportRef.current = transport;
      setMySenderId(transport.senderId);
    }, 350);

    return () => {
      window.clearTimeout(timer);
      closeConnection();
      stopSpeech();
    };
  }, [roomCode, reconnectNonce, closeConnection]);

  useEffect(() => {
    transportRef.current?.triggerHello();
  }, [playerName, mode, difficulty]);

  // Countdown timer for Cashbuilder & Finale sprints (paused on disconnect)
  useEffect(() => {
    if (partnerDisconnect !== null) return;
    if (phase !== 'CASHBUILDER' && phase !== 'FINALE_CANDIDATE' && phase !== 'FINALE_CHASER') {
      return;
    }

    if (secondsLeft <= 0) {
      playTimerEnd(soundRef.current);
      if (phase === 'CASHBUILDER' && iAmCandidate) {
        setLastFlash(null);
        setPhase('OFFER_PICK');
        transportRef.current?.send({
          type: 'CB_END',
          senderId: transportRef.current.senderId,
          cbCash: cbCashRef.current,
        });
      } else if (phase === 'FINALE_CANDIDATE' && iAmCandidate) {
        const startLead = mode === 'coop' ? 2 : 1;
        const target = Math.max(startLead, finTargetRef.current);
        setFinaleTarget(target);
        setChaserFinaleScore(0);
        setPushbackActive(false);
        setSecondsLeft(FINALE_SECONDS);
        setLastFlash(null);
        setPhase('FINALE_CHASER');
        transportRef.current?.send({
          type: 'FIN_CAND_END',
          senderId: transportRef.current.senderId,
          target,
        });
      } else if (phase === 'FINALE_CHASER') {
        const teamWon = chaserFinaleScore < finaleTarget;
        setWinner(teamWon ? 'team' : 'chaser');
        if (teamWon) playVictoryFanfare(soundRef.current);
        else playGentleMiss(soundRef.current);
        setPhase('RESULT');
      }
      return;
    }

    const id = window.setTimeout(() => {
      if (secondsLeft <= 6 && secondsLeft > 1) {
        playTimerTick(soundRef.current);
      }
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [phase, secondsLeft, partnerDisconnect, iAmCandidate, mode, chaserFinaleScore, finaleTarget]);

  // AI Chaser tick during Koop Finale
  useEffect(() => {
    if (phase !== 'FINALE_CHASER' || mode !== 'coop' || !iAmCandidate || pushbackActive || partnerDisconnect !== null) {
      return;
    }
    const id = window.setTimeout(() => {
      const nextQ = qPtrRef.current + 1;
      const aiRight = simulateAiChaserCorrect(seedRef.current, nextQ + 200, 0.72);
      if (aiRight) {
        const nextScore = cFinRef.current + 1;
        setChaserFinaleScore(nextScore);
        setQPtr(nextQ);
        setLastFlash('🕵️ KI-Jäger trifft (+1)');
        transportRef.current?.send({
          type: 'FIN_CHASER_TICK',
          senderId: transportRef.current.senderId,
          chaserScore: nextScore,
          qPtr: nextQ,
          pushbackActive: false,
        });
        if (nextScore >= finTargetRef.current) {
          setWinner('chaser');
          playGentleMiss(soundRef.current);
          setPhase('RESULT');
        }
      } else {
        setQPtr(nextQ);
        setPushbackActive(true);
        setLastFlash('🛡️ Chance auf Rücksetzer!');
        transportRef.current?.send({
          type: 'FIN_CHASER_TICK',
          senderId: transportRef.current.senderId,
          chaserScore: cFinRef.current,
          qPtr: nextQ,
          pushbackActive: true,
        });
      }
    }, 4500);
    return () => window.clearTimeout(id);
  }, [phase, mode, iAmCandidate, pushbackActive, partnerDisconnect, qPtr]);

  // Speak question in CHASE phase
  useEffect(() => {
    if (phase === 'CHASE' && currentQuestion && !chaseReveal) {
      stopSpeech();
      speakGerman(currentQuestion.question, voiceRef.current);
    }
  }, [phase, currentQuestion, chaseReveal]);

  const handleStartMatch = () => {
    const check = validateRoomCode(roomCode);
    if (!check.valid) {
      setStartError(check.error ?? 'Ungültiger Raumcode.');
      return;
    }
    if (!(syncStatus === 'connected' && partnerRoomCode === check.normalized)) {
      setStartError(
        `Raumcode ${check.normalized} ist noch nicht mit dem 2. Gerät verbunden. Bitte auf beiden Geräten denselben Code eingeben!`,
      );
      return;
    }
    setStartError(null);
    const seed = `${check.normalized}-${Date.now().toString(36)}`;
    setAssignedCandidate(null);
    beginMatch(seed, mode, difficulty);
    transportRef.current?.send({
      type: 'START_MATCH',
      senderId: transportRef.current.senderId,
      seed,
      mode,
      difficulty,
    });
  };

  const myCbTurn = mode === 'duel' ? iAmCandidate : (cbTurnsDone % 2 === 0) === iAmCandidate;
  const myCanAnswerFinaleCand =
    mode === 'duel' ? iAmCandidate : ((finaleTarget + qPtr) % 2 === 0) === iAmCandidate;

  const handleAnswer = (optIdx: number) => {
    if (!currentQuestion) return;
    const correct = optIdx === currentQuestion.correctIndex;

    if (phase === 'CASHBUILDER' && myCbTurn) {
      const nextQ = qPtr + 1;
      setQPtr(nextQ);
      setCbTurnsDone((t) => t + 1);
      if (correct) {
        setCbCash((c) => c + CASHBUILDER_STEP_VALUE);
        setLastFlash(`✅ +${formatEuro(CASHBUILDER_STEP_VALUE)}`);
        playSuccessFanfare(soundEnabled);
      } else {
        setLastFlash(`❌ Falsch (${currentQuestion.options[currentQuestion.correctIndex]})`);
        playGentleMiss(soundEnabled);
      }
      transportRef.current?.send({
        type: 'CB_ANSWER',
        senderId: transportRef.current.senderId,
        qPtr,
        correct,
      });
    } else if (phase === 'OFFER_PICK') {
      return;
    } else if (phase === 'CHASE' && !chaseReveal && !myChaseAns) {
      setMyChaseAns({ idx: optIdx, correct });
      playCardFlip(soundEnabled);
      transportRef.current?.send({
        type: 'CHASE_ANSWER',
        senderId: transportRef.current.senderId,
        qPtr,
        correct,
        optionIdx: optIdx,
      });
    } else if (phase === 'FINALE_CANDIDATE' && myCanAnswerFinaleCand) {
      const nextQ = qPtr + 1;
      setQPtr(nextQ);
      if (correct) {
        setFinaleTarget((t) => t + 1);
        setLastFlash('✅ +1 Vorsprung!');
        playSuccessFanfare(soundEnabled);
      } else {
        setLastFlash('❌ Leider falsch');
        playGentleMiss(soundEnabled);
      }
      transportRef.current?.send({
        type: 'FIN_CAND_ANSWER',
        senderId: transportRef.current.senderId,
        qPtr,
        correct,
      });
    } else if (phase === 'FINALE_CHASER') {
      if (pushbackActive && (mode === 'coop' || iAmCandidate)) {
        setPushbackActive(false);
        setQPtr((p) => p + 1);
        if (correct) {
          setChaserFinaleScore((s) => Math.max(0, s - 1));
          setLastFlash('🛡️ Rücksetzer! Jäger −1');
          playSuccessFanfare(soundEnabled);
        } else {
          setLastFlash('❌ Kein Rücksetzer');
          playGentleMiss(soundEnabled);
        }
        transportRef.current?.send({
          type: 'PUSHBACK_ANSWER',
          senderId: transportRef.current.senderId,
          qPtr,
          correct,
        });
      } else if (!pushbackActive && mode === 'duel' && !iAmCandidate) {
        const nextQ = qPtr + 1;
        setQPtr(nextQ);
        if (correct) {
          const nextScore = chaserFinaleScore + 1;
          setChaserFinaleScore(nextScore);
          setLastFlash('🕵️ Jäger trifft (+1)');
          playSuccessFanfare(soundEnabled);
          transportRef.current?.send({
            type: 'FIN_CHASER_TICK',
            senderId: transportRef.current.senderId,
            chaserScore: nextScore,
            qPtr: nextQ,
            pushbackActive: false,
          });
          if (nextScore >= finaleTarget) {
            setWinner('chaser');
            setPhase('RESULT');
          }
        } else {
          setPushbackActive(true);
          setLastFlash('🛡️ Chance auf Rücksetzer für den Kandidaten!');
          playGentleMiss(soundEnabled);
          transportRef.current?.send({
            type: 'FIN_CHASER_TICK',
            senderId: transportRef.current.senderId,
            chaserScore: chaserFinaleScore,
            qPtr: nextQ,
            pushbackActive: true,
          });
        }
      }
    }
  };

  const handlePickOffer = (offer: ChaseOffer) => {
    if (!iAmCandidate) return;
    setSelectedOffer(offer);
    setPlayerPos(offer.startPos);
    setChaserPos(0);
    setMyChaseAns(null);
    setOppChaseAns(null);
    setChaseReveal(null);
    setPhase('CHASE');
    playCardFlip(soundEnabled);
    transportRef.current?.send({
      type: 'PICK_OFFER',
      senderId: transportRef.current.senderId,
      offer,
    });
  };

  const handleChaseContinue = () => {
    if (!chaseReveal) return;
    if (chaseReveal.outcome === 'caught') {
      setWinner('chaser');
      setPhase('RESULT');
      return;
    }
    if (chaseReveal.outcome === 'safe') {
      const lead = mode === 'coop' ? 2 : 1;
      setFinaleTarget(lead);
      setSecondsLeft(FINALE_SECONDS);
      setLastFlash(null);
      setQPtr((p) => p + 1);
      setPhase('FINALE_CANDIDATE');
      return;
    }
    setChaseReveal(null);
    setMyChaseAns(null);
    setOppChaseAns(null);
    setQPtr((p) => p + 1);
    transportRef.current?.send({
      type: 'CHASE_NEXT',
      senderId: transportRef.current.senderId,
    });
  };

  const codeCheck = validateRoomCode(roomCode);
  const normCode = codeCheck.normalized;
  const isCodeMatch = codeCheck.valid && syncStatus === 'connected' && partnerRoomCode === normCode;

  return (
    <div className="ea-app ea-p2p-app">
      <header className="ea-header">
        <div className="ea-header-brand">
          <button
            type="button"
            className="ea-header-btn ea-header-home"
            onClick={() => {
              stopSpeech();
              closeConnection();
              onBackToLauncher();
            }}
          >
            ← Spielewelt
          </button>
          <span className="ea-header-title">🕵️ Gefragt – Gejagt</span>
        </div>
        <div className="ea-header-actions">
          <button
            type="button"
            className="ea-header-btn"
            onClick={() => setSoundEnabled((s) => !s)}
          >
            {soundEnabled ? '🔊 Ton' : '🔇 Ton'}
          </button>
          <button
            type="button"
            className="ea-header-btn"
            onClick={() => {
              if (voiceEnabled) stopSpeech();
              setVoiceEnabled((v) => !v);
            }}
          >
            {voiceEnabled ? '🗣️ Vorlesen' : '🤐 Stumm'}
          </button>
          {onToggleDarkMode && (
            <button
              type="button"
              className="ea-header-btn ea-theme-toggle"
              aria-pressed={darkMode}
              onClick={onToggleDarkMode}
            >
              {darkMode ? '☀️ Hell' : '🌙 Dunkel'}
            </button>
          )}
        </div>
      </header>

      <main className="ea-main ea-p2p-main">
        {phase === 'SETUP' && (
          <div className="ea-setup-wrapper">
            <div className="ea-setup-card">
              <div className="ea-setup-hero">
                <span style={{ fontSize: '3rem' }} aria-hidden="true">🕵️🏃</span>
                <div>
                  <h1 className="ea-setup-hero-title">Gefragt – Gejagt</h1>
                  <p className="ea-setup-hero-sub">
                    Schnellraterunde, 3 Angebote, Verfolgungsjagd auf der 7-Stufen-Leiter und
                    Finale mit Rücksetzer!
                  </p>
                </div>
              </div>

              <section className="ea-setup-section" aria-label="Modus und Schwierigkeit">
                <h2 className="ea-setup-label">Spielmodus</h2>
                <div className="ea-qd-ages" style={{ marginBottom: 10 }}>
                  <button
                    type="button"
                    className={`ea-pill-btn${mode === 'duel' ? ' is-selected' : ''}`}
                    onClick={() => setMode('duel')}
                  >
                    ⚔️ Duell: Kandidat vs. Jäger
                  </button>
                  <button
                    type="button"
                    className={`ea-pill-btn${mode === 'coop' ? ' is-selected' : ''}`}
                    onClick={() => setMode('coop')}
                  >
                    🤝 Koop-Team vs. KI-Jäger
                  </button>
                </div>
                <div className="ea-qd-ages">
                  <button
                    type="button"
                    className={`ea-pill-btn${difficulty === 'family' ? ' is-selected' : ''}`}
                    onClick={() => setDifficulty('family')}
                  >
                    👨‍👩‍👧 Familie
                  </button>
                  <button
                    type="button"
                    className={`ea-pill-btn${difficulty === 'classic' ? ' is-selected' : ''}`}
                    onClick={() => setDifficulty('classic')}
                  >
                    🎓 Klassisch
                  </button>
                </div>
              </section>

              <section className="ea-setup-section" aria-label="Raumcode und Name">
                <h2 className="ea-setup-label">Raumcode &amp; dein Name</h2>
                <div className="ea-wie-setup-row">
                  <div className="ea-wie-field">
                    <label htmlFor="gg-room-code">Raumcode (auf beiden Geräten gleich)</label>
                    <div className="ea-wie-code-input-wrap">
                      <input
                        id="gg-room-code"
                        type="text"
                        className="ea-player-input ea-wie-code-input"
                        value={roomCode}
                        maxLength={8}
                        onChange={(e) => {
                          setStartError(null);
                          setPartnerRoomCode(null);
                          setRoomCode(e.target.value.toUpperCase().slice(0, 8));
                        }}
                        placeholder="z.B. JAGD42"
                      />
                      <button
                        type="button"
                        className="ea-pill-btn"
                        onClick={() => {
                          setStartError(null);
                          setPartnerRoomCode(null);
                          setRoomCode(generateRoomCode());
                        }}
                      >
                        🎲 Neu
                      </button>
                    </div>
                  </div>
                  <div className="ea-wie-field">
                    <label htmlFor="gg-player-name">Dein Name</label>
                    <input
                      id="gg-player-name"
                      type="text"
                      className="ea-player-input"
                      value={playerName}
                      maxLength={18}
                      onChange={(e) => setPlayerName(e.target.value)}
                    />
                  </div>
                </div>

                <div
                  className={`ea-wie-lobby-status is-${!codeCheck.valid ? 'error' : isCodeMatch ? 'connected' : syncStatus}`}
                  role="status"
                >
                  {!codeCheck.valid ? (
                    <span>⚠️ {codeCheck.error}</span>
                  ) : isCodeMatch ? (
                    <span>
                      🟢 <strong>Verbunden!</strong> Raumcode <strong>{normCode}</strong> passt –{' '}
                      <strong>{partnerName}</strong> ist dabei!{' '}
                      {mode === 'duel' && (
                        <strong>{iAmCandidate ? '(Du: Kandidat 🏃)' : '(Du: Jäger 🕵️)'}</strong>
                      )}
                    </span>
                  ) : syncStatus === 'waiting' ? (
                    <span>
                      🟡 Raum <strong>{normCode}</strong> ist offen – warte auf das 2. Gerät…
                    </span>
                  ) : syncStatus === 'error' ? (
                    <span>
                      🔴 Verbindungsfehler.{' '}
                      <button
                        type="button"
                        className="ea-pill-btn"
                        onClick={() => setReconnectNonce((n) => n + 1)}
                      >
                        Neu verbinden
                      </button>
                    </span>
                  ) : (
                    <span>🟡 Verbinde mit Raum <strong>{normCode}</strong>…</span>
                  )}
                </div>
                {startError && <p className="ea-setup-warning" role="alert">{startError}</p>}
              </section>

              <div className="ea-setup-submit">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={handleStartMatch}
                >
                  {isCodeMatch ? 'Jagd starten!' : 'Raumcode prüfen & starten'}
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'CASHBUILDER' && currentQuestion && (
          <div className="ea-gg-wrap">
            <div className="ea-p2p-topbar">
              <div className="ea-p2p-score-chip is-active">
                <span>Schnellraterunde</span>
                <strong>💰 {formatEuro(cbCash)}</strong>
              </div>
              <div className={`ea-wb-timer${secondsLeft <= 10 ? ' is-urgent' : ''}`}>
                <span>Zeit</span>
                <strong>⏱ {secondsLeft}s</strong>
              </div>
              <div className="ea-p2p-score-chip">
                <span>Status</span>
                <strong>{myCbTurn ? 'Du antwortest!' : `${partnerName} dran…`}</strong>
              </div>
            </div>
            {lastFlash && <div className="ea-gg-flash">{lastFlash}</div>}
            <div className="ea-setup-card ea-qd-card">
              <h2 className="ea-trivia-q-text">{currentQuestion.question}</h2>
              <div className="ea-gg-options">
                {currentQuestion.options.map((opt, idx) => (
                  <button
                    key={`${currentQuestion.id}-${idx}`}
                    type="button"
                    className="ea-gg-opt"
                    disabled={!myCbTurn}
                    onClick={() => handleAnswer(idx)}
                  >
                    <span className="ea-gg-opt-key">{String.fromCharCode(65 + idx)}</span>
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {phase === 'OFFER_PICK' && (
          <div className="ea-setup-wrapper">
            <div className="ea-setup-card ea-qd-card">
              <h2 className="ea-qd-heading">
                Erspieltes Geld: <strong>{formatEuro(cbCash)}</strong>
              </h2>
              <p style={{ textAlign: 'center', margin: 0 }}>
                {iAmCandidate
                  ? 'Wähle dein Angebot für die Verfolgungsjagd:'
                  : `⏳ ${partnerName} wählt ein Angebot…`}
              </p>
              <div className="ea-gg-offers">
                {offers.map((offer) => (
                  <button
                    key={offer.id}
                    type="button"
                    className={`ea-gg-offer is-${offer.id}`}
                    disabled={!iAmCandidate}
                    onClick={() => handlePickOffer(offer)}
                  >
                    <span className="ea-gg-offer-lbl">{offer.label}</span>
                    <strong className="ea-gg-offer-amt">{formatEuro(offer.amount)}</strong>
                    <span className="ea-gg-offer-pos">
                      Start auf Stufe {offer.startPos} / {CHASE_BOARD_STEPS}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {phase === 'CHASE' && currentQuestion && (
          <div className="ea-gg-chase-layout">
            <div className="ea-gg-board" aria-label="Verfolgungsleiter">
              {Array.from({ length: CHASE_BOARD_STEPS + 1 }, (_, step) => {
                const isChaser = chaserPos === step;
                const isPlayer = playerPos === step;
                const isGoal = step === CHASE_BOARD_STEPS;
                return (
                  <div
                    key={step}
                    className={`ea-gg-step${isGoal ? ' is-goal' : ''}${isChaser ? ' has-chaser' : ''}${isPlayer ? ' has-player' : ''}`}
                  >
                    <span className="ea-gg-step-num">{isGoal ? '🏆' : step}</span>
                    <span className="ea-gg-step-content">
                      {isChaser && (
                        <span key={`ch-${chaserPos}`} className="ea-gg-badge is-chaser is-pop">
                          🕵️ Jäger
                        </span>
                      )}
                      {isPlayer && (
                        <span key={`pl-${playerPos}`} className="ea-gg-badge is-player is-pop">
                          🏃 {formatEuro(selectedOffer?.amount ?? cbCash)}
                        </span>
                      )}
                      {isGoal && !isPlayer && <span>Sicherheit / Finale!</span>}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="ea-setup-card ea-qd-card">
              {lastFlash && <div className="ea-gg-flash">{lastFlash}</div>}
              <div className="ea-trivia-q-top">
                <span className="ea-trivia-q-age">
                  {mode === 'duel'
                    ? iAmCandidate
                      ? '🏃 Du: Kandidat'
                      : '🕵️ Du: Jäger'
                    : '🤝 Koop-Team vs. KI-Jäger'}
                </span>
                <span className="ea-trivia-q-age">
                  {chaseReveal
                    ? 'Auflösung'
                    : myChaseAns
                      ? 'Antwort eingeloggt…'
                      : 'Wähle A, B oder C!'}
                </span>
              </div>
              <h2 className="ea-trivia-q-text">{currentQuestion.question}</h2>
              <div className="ea-gg-options">
                {currentQuestion.options.map((opt, idx) => {
                  let cls = 'ea-gg-opt';
                  if (chaseReveal) {
                    if (idx === currentQuestion.correctIndex) cls += ' is-correct';
                    else if (myChaseAns?.idx === idx) cls += ' is-wrong';
                  } else if (myChaseAns?.idx === idx) {
                    cls += ' is-selected';
                  }
                  return (
                    <button
                      key={`${currentQuestion.id}-${idx}`}
                      type="button"
                      className={cls}
                      disabled={Boolean(myChaseAns) || Boolean(chaseReveal)}
                      onClick={() => handleAnswer(idx)}
                    >
                      <span className="ea-gg-opt-key">{String.fromCharCode(65 + idx)}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {chaseReveal && (
                <div className="ea-qd-after-answer">
                  <p className="ea-qd-fact">
                    🏃 Kandidat: {chaseReveal.playerCorrect ? '✅ Richtig (+1)' : '❌ Falsch'} ·{' '}
                    🕵️ Jäger: {chaseReveal.chaserCorrect ? '✅ Richtig (+1)' : '❌ Falsch'}
                  </p>
                  <button
                    type="button"
                    className="ea-btn ea-btn-primary"
                    onClick={handleChaseContinue}
                  >
                    {chaseReveal.outcome === 'caught'
                      ? 'Erwischt! Zum Ergebnis'
                      : chaseReveal.outcome === 'safe'
                        ? 'Geschafft! Ins Finale 🏆'
                        : 'Nächste Frage →'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {(phase === 'FINALE_CANDIDATE' || phase === 'FINALE_CHASER') && currentQuestion && (
          <div className="ea-gg-wrap">
            <div className="ea-p2p-topbar">
              <div className="ea-p2p-score-chip is-active">
                <span>🎯 Ziel / Vorsprung</span>
                <strong>{finaleTarget}</strong>
              </div>
              <div className={`ea-wb-timer${secondsLeft <= 10 ? ' is-urgent' : ''}`}>
                <span>{phase === 'FINALE_CANDIDATE' ? 'Finale: Team' : 'Finale: Jäger'}</span>
                <strong>⏱ {secondsLeft}s</strong>
              </div>
              <div className="ea-p2p-score-chip">
                <span>🕵️ Jäger-Stand</span>
                <strong>{chaserFinaleScore} / {finaleTarget}</strong>
              </div>
            </div>
            {lastFlash && <div className="ea-gg-flash">{lastFlash}</div>}
            <div className="ea-setup-card ea-qd-card">
              <h2 className="ea-qd-heading">
                {phase === 'FINALE_CANDIDATE'
                  ? myCanAnswerFinaleCand
                    ? 'Finale: Schnell beantworten!'
                    : `⏳ ${partnerName} baut Vorsprung aus…`
                  : pushbackActive
                    ? '🛡️ RÜCKSETZER-CHANCE! Richtig = Jäger −1!'
                    : mode === 'duel'
                      ? !iAmCandidate
                        ? '🕵️ Du bist der Jäger – hol das Team ein!'
                        : `⏳ ${partnerName} (Jäger) antwortet…`
                      : '🕵️ KI-Jäger rechnet…'}
              </h2>
              <h3 className="ea-trivia-q-text">{currentQuestion.question}</h3>
              <div className="ea-gg-options">
                {currentQuestion.options.map((opt, idx) => {
                  const canTap =
                    (phase === 'FINALE_CANDIDATE' && myCanAnswerFinaleCand) ||
                    (phase === 'FINALE_CHASER' &&
                      ((pushbackActive && (mode === 'coop' || iAmCandidate)) ||
                        (!pushbackActive && mode === 'duel' && !iAmCandidate)));
                  return (
                    <button
                      key={`${currentQuestion.id}-${idx}`}
                      type="button"
                      className="ea-gg-opt"
                      disabled={!canTap}
                      onClick={() => handleAnswer(idx)}
                    >
                      <span className="ea-gg-opt-key">{String.fromCharCode(65 + idx)}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {phase === 'RESULT' && (
          <div className="ea-setup-wrapper">
            <div className="ea-setup-card ea-p2p-result">
              <span style={{ fontSize: '4rem' }} aria-hidden="true">
                {winner === 'team' ? '🏆' : '🕵️'}
              </span>
              <h1 className="ea-victory-title">
                {winner === 'team'
                  ? 'Der Jäger wurde geschlagen!'
                  : 'Der Jäger hat euch eingeholt!'}
              </h1>
              <p className="ea-victory-subtitle">
                {winner === 'team'
                  ? `Euer Gewinn: ${formatEuro(selectedOffer?.amount ?? cbCash)}`
                  : 'Beim nächsten Mal entkommt ihr bestimmt!'}
              </p>
              <div className="ea-victory-actions">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={() => {
                    const seed = `${normCode}-${Date.now().toString(36)}`;
                    setAssignedCandidate(null);
                    beginMatch(seed, mode, difficulty);
                    transportRef.current?.send({
                      type: 'REMATCH',
                      senderId: transportRef.current.senderId,
                      seed,
                      mode,
                      difficulty,
                    });
                  }}
                >
                  Revanche!
                </button>
                <button
                  type="button"
                  className="ea-btn ea-btn-mint"
                  onClick={() => setPhase('SETUP')}
                >
                  Zur Lobby
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      {partnerDisconnect && phase !== 'SETUP' && (
        <PartnerDisconnectOverlay
          partnerName={partnerName}
          roomCode={normCode}
          reason={partnerDisconnect.reason}
          onBackToLobby={() => {
            setPartnerDisconnect(null);
            setPhase('SETUP');
          }}
          onExitGame={() => {
            stopSpeech();
            closeConnection();
            onBackToLauncher();
          }}
        />
      )}
    </div>
  );
}
