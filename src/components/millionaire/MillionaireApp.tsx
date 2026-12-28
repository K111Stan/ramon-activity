import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MillionaireQuestion, MillionaireTier } from '../../data/millionaireQuestions';
import { generateRoomCode, validateRoomCode } from '../../data/werIstEs';
import {
  buildMillionaireDeck,
  computeAudiencePoll,
  computeFiftyFifty,
  formatEuro,
  getGuaranteedAmount,
  getTierForLevel,
  getWalkAwayAmount,
  MONEY_LADDER,
  SAFETY_LEVEL_INDICES,
  type MillionaireMode,
} from '../../engine/millionaire';
import {
  playCardFlip,
  playGentleMiss,
  playSuccessFanfare,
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

type LifelineKey = 'fifty' | 'audience' | 'expert' | 'swap';

interface LifelinesUsed {
  fifty: boolean;
  audience: boolean;
  expert: boolean;
  swap: boolean;
}

type MillionairePhase = 'SETUP' | 'PLAYING' | 'REVEAL' | 'RESULT';

type MillionaireMessage =
  | { type: 'HELLO'; senderId: string; name: string; roomCode: string; mode: MillionaireMode }
  | { type: 'START_MATCH'; senderId: string; seed: string; mode: MillionaireMode }
  | {
      type: 'SYNC_STATE';
      senderId: string;
      seed: string;
      mode: MillionaireMode;
      phase: 'PLAYING' | 'REVEAL' | 'RESULT';
      levelIdx: number;
      swapped: boolean;
      lifelines: LifelinesUsed;
      eliminated: number[];
      audiencePoll: number[] | null;
      showExpert: boolean;
      hostVote: number | null;
      guestVote: number | null;
      lockedIndex: number | null;
      finalPrize: number | null;
      endReason: 'won' | 'wrong' | 'walkaway' | null;
    }
  | { type: 'VOTE'; senderId: string; levelIdx: number; optionIdx: number | null }
  | { type: 'USE_LIFELINE'; senderId: string; levelIdx: number; lifeline: LifelineKey }
  | { type: 'LOCK_IN'; senderId: string; levelIdx: number; optionIdx: number }
  | { type: 'NEXT_LEVEL'; senderId: string; nextLevelIdx: number }
  | { type: 'WALK_AWAY_PROPOSE'; senderId: string; levelIdx: number }
  | { type: 'WALK_AWAY_CANCEL'; senderId: string }
  | { type: 'WALK_AWAY_CONFIRM'; senderId: string; prize: number }
  | { type: 'REMATCH'; senderId: string; seed: string; mode: MillionaireMode };

export interface MillionaireAppProps {
  onBackToLauncher: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

const INITIAL_LIFELINES: LifelinesUsed = {
  fifty: false,
  audience: false,
  expert: false,
  swap: false,
};

export function MillionaireApp({
  onBackToLauncher,
  darkMode = false,
  onToggleDarkMode,
}: MillionaireAppProps) {
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [playerName, setPlayerName] = useState<string>('Spieler 1');
  const [mode, setMode] = useState<MillionaireMode>('classic');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [phase, setPhase] = useState<MillionairePhase>('SETUP');

  // Connection state
  const transportRef = useRef<RoomTransport<MillionaireMessage> | null>(null);
  const [syncStatus, setSyncStatus] = useState<RoomSyncStatus>('disconnected');
  const [partnerName, setPartnerName] = useState('Mitspieler');
  const [partnerRoomCode, setPartnerRoomCode] = useState<string | null>(null);
  const [partnerDisconnect, setPartnerDisconnect] = useState<{
    reason: PartnerDisconnectReason;
  } | null>(null);
  const [reconnectNonce, setReconnectNonce] = useState(0);
  const [startError, setStartError] = useState<string | null>(null);

  // Match state
  const [matchSeed, setMatchSeed] = useState<string>(roomCode);
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [swappedLevel, setSwappedLevel] = useState<boolean>(false);
  const [swappedMap, setSwappedMap] = useState<Record<number, boolean>>({});
  const [lifelines, setLifelines] = useState<LifelinesUsed>(INITIAL_LIFELINES);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [audiencePoll, setAudiencePoll] = useState<number[] | null>(null);
  const [showExpert, setShowExpert] = useState(false);

  const [myVote, setMyVote] = useState<number | null>(null);
  const [oppVote, setOppVote] = useState<number | null>(null);
  const [lockedIndex, setLockedIndex] = useState<number | null>(null);
  const [walkAwayState, setWalkAwayState] = useState<'none' | 'me' | 'opp'>('none');
  const [finalPrize, setFinalPrize] = useState<number | null>(null);
  const [endReason, setEndReason] = useState<'won' | 'wrong' | 'walkaway' | null>(null);

  const [partnerToast, setPartnerToast] = useState<{ text: string; seq: number } | null>(null);
  // Refs for callbacks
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
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const seedRef = useRef(matchSeed);
  seedRef.current = matchSeed;
  const levelRef = useRef(levelIdx);
  levelRef.current = levelIdx;
  const swappedRef = useRef(swappedLevel);
  swappedRef.current = swappedLevel;
  const lifelinesRef = useRef(lifelines);
  lifelinesRef.current = lifelines;
  const elimRef = useRef(eliminated);
  elimRef.current = eliminated;
  const audRef = useRef(audiencePoll);
  audRef.current = audiencePoll;
  const expertRef = useRef(showExpert);
  expertRef.current = showExpert;
  const myVoteRef = useRef(myVote);
  myVoteRef.current = myVote;
  const oppVoteRef = useRef(oppVote);
  oppVoteRef.current = oppVote;
  const lockedRef = useRef(lockedIndex);
  lockedRef.current = lockedIndex;
  const finalPrizeRef = useRef(finalPrize);
  finalPrizeRef.current = finalPrize;
  const endReasonRef = useRef(endReason);
  endReasonRef.current = endReason;

  const deck = useMemo(() => buildMillionaireDeck(matchSeed, mode), [matchSeed, mode]);

  const currentQuestion: MillionaireQuestion | undefined = useMemo(() => {
    const base = deck.questions[levelIdx];
    if (!base) return undefined;
    if (swappedMap[levelIdx]) {
      const tier: MillionaireTier = getTierForLevel(levelIdx);
      const replacement = deck.swaps[tier][0];
      if (replacement) return replacement;
    }
    return base;
  }, [deck, levelIdx, swappedMap]);

  const currentQuestionRef = useRef(currentQuestion);
  currentQuestionRef.current = currentQuestion;

  const closeConnection = useCallback(() => {
    if (transportRef.current) {
      transportRef.current.close();
      transportRef.current = null;
    }
    setSyncStatus('disconnected');
    setPartnerRoomCode(null);
  }, []);

  const beginMatch = useCallback((seed: string, nextMode: MillionaireMode) => {
    setMatchSeed(seed);
    setMode(nextMode);
    setLevelIdx(0);
    setSwappedLevel(false);
    setSwappedMap({});
    setLifelines({ ...INITIAL_LIFELINES });
    setEliminated([]);
    setAudiencePoll(null);
    setShowExpert(false);
    setMyVote(null);
    setOppVote(null);
    setLockedIndex(null);
    setWalkAwayState('none');
    setFinalPrize(null);
    setEndReason(null);
    setPartnerDisconnect(null);
    setPhase('PLAYING');
    playCardFlip(soundRef.current);
  }, []);

  const beginMatchRef = useRef(beginMatch);
  beginMatchRef.current = beginMatch;

  const applyLifeline = useCallback((lifeline: LifelineKey, lvl: number) => {
    const q = currentQuestionRef.current;
    if (!q) return;
    setLifelines((prev) => ({ ...prev, [lifeline]: true }));
    if (lifeline === 'fifty') {
      const elim = computeFiftyFifty(q.correctIndex, `${seedRef.current}-l${lvl}`);
      setEliminated(elim);
      setMyVote((v) => (v !== null && elim.includes(v) ? null : v));
      setOppVote((v) => (v !== null && elim.includes(v) ? null : v));
      playCardFlip(soundRef.current);
    } else if (lifeline === 'audience') {
      const poll = computeAudiencePoll(q.correctIndex, lvl, elimRef.current, seedRef.current);
      setAudiencePoll(poll);
      playCardFlip(soundRef.current);
    } else if (lifeline === 'expert') {
      setShowExpert(true);
      playCardFlip(soundRef.current);
    } else if (lifeline === 'swap') {
      setSwappedLevel(true);
      setSwappedMap((prev) => ({ ...prev, [lvl]: true }));
      setEliminated([]);
      setAudiencePoll(null);
      setShowExpert(false);
      setMyVote(null);
      setOppVote(null);
      playCardFlip(soundRef.current);
    }
  }, []);

  const applyLifelineRef = useRef(applyLifeline);
  applyLifelineRef.current = applyLifeline;

  const applyLockIn = useCallback((optionIdx: number, lvl: number) => {
    const q = currentQuestionRef.current;
    if (!q) return;
    setLockedIndex(optionIdx);
    setWalkAwayState('none');
    const correct = optionIdx === q.correctIndex;
    if (correct) {
      if (lvl === MONEY_LADDER.length - 1) {
        playVictoryFanfare(soundRef.current);
        speakGerman('Herzlichen Glückwunsch! Ihr seid Millionäre!', voiceRef.current);
      } else {
        playSuccessFanfare(soundRef.current);
        speakGerman(`Richtig! ${formatEuro(MONEY_LADDER[lvl])}!`, voiceRef.current);
      }
    } else {
      playGentleMiss(soundRef.current);
      const safe = getGuaranteedAmount(lvl);
      speakGerman(`Leider falsch! Ihr fallt auf ${formatEuro(safe)}.`, voiceRef.current);
    }
    setPhase('REVEAL');
  }, []);

  const applyLockInRef = useRef(applyLockIn);
  applyLockInRef.current = applyLockIn;

  const goToNextLevel = useCallback((nextLvl: number) => {
    setLevelIdx(nextLvl);
    setSwappedLevel(false);
    setEliminated([]);
    setAudiencePoll(null);
    setShowExpert(false);
    setMyVote(null);
    setOppVote(null);
    setLockedIndex(null);
    setWalkAwayState('none');
    setPhase('PLAYING');
    playCardFlip(soundRef.current);
  }, []);

  const goToNextLevelRef = useRef(goToNextLevel);
  goToNextLevelRef.current = goToNextLevel;

  // Live P2P room connection
  useEffect(() => {
    const check = validateRoomCode(roomCode);
    const norm = check.normalized;
    setPartnerRoomCode(null);
    setPartnerDisconnect(null);
    if (!check.valid) {
      closeConnection();
      return;
    }
    setSyncStatus('connecting');

    const timer = window.setTimeout(() => {
      closeConnection();
      const transport = createRoomTransport<MillionaireMessage>(
        `fantasie-spielewelt-millionaer-${norm}`,
        'wwm',
        (senderId) => ({
          type: 'HELLO',
          senderId,
          name: playerNameRef.current.trim() || 'Spieler',
          roomCode: norm,
          mode: modeRef.current,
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
            setPartnerDisconnect(null);
            if (phaseRef.current !== 'SETUP') {
              transport.send({
                type: 'SYNC_STATE',
                senderId: transport.senderId,
                seed: seedRef.current,
                mode: modeRef.current,
                phase: phaseRef.current,
                levelIdx: levelRef.current,
                swapped: swappedRef.current,
                lifelines: lifelinesRef.current,
                eliminated: elimRef.current,
                audiencePoll: audRef.current,
                showExpert: expertRef.current,
                hostVote: myVoteRef.current,
                guestVote: oppVoteRef.current,
                lockedIndex: lockedRef.current,
                finalPrize: finalPrizeRef.current,
                endReason: endReasonRef.current,
              });
            }
          } else if (msg.type === 'START_MATCH' || msg.type === 'REMATCH') {
            beginMatchRef.current(msg.seed, msg.mode);
          } else if (msg.type === 'SYNC_STATE') {
            setMatchSeed(msg.seed);
            setMode(msg.mode);
            setLevelIdx(msg.levelIdx);
            setSwappedLevel(msg.swapped);
            setSwappedMap(msg.swapped ? { [msg.levelIdx]: true } : {});
            setLifelines(msg.lifelines);
            setEliminated(msg.eliminated);
            setAudiencePoll(msg.audiencePoll);
            setShowExpert(msg.showExpert);
            setMyVote(msg.guestVote);
            setOppVote(msg.hostVote);
            setLockedIndex(msg.lockedIndex);
            setFinalPrize(msg.finalPrize);
            setEndReason(msg.endReason);
            setPartnerDisconnect(null);
            setPhase(msg.phase);
          } else if (msg.type === 'VOTE') {
            if (msg.levelIdx === levelRef.current) {
              setOppVote(msg.optionIdx);
              if (msg.optionIdx !== null) {
                const letter = String.fromCharCode(65 + msg.optionIdx);
                setPartnerToast((prev) => ({
                  text: `💬 ${partnerNameRef.current} schlägt ${letter} vor`,
                  seq: (prev?.seq ?? 0) + 1,
                }));
              }
            }
          } else if (msg.type === 'USE_LIFELINE') {
            if (msg.levelIdx === levelRef.current) {
              applyLifelineRef.current(msg.lifeline, msg.levelIdx);
              const labels: Record<LifelineKey, string> = {
                fifty: '50:50',
                audience: 'Publikumsjoker',
                expert: 'Experten-Tipp',
                swap: 'Frage tauschen',
              };
              setPartnerToast((prev) => ({
                text: `✨ ${partnerNameRef.current} nutzte ${labels[msg.lifeline]}!`,
                seq: (prev?.seq ?? 0) + 1,
              }));
            }
          } else if (msg.type === 'LOCK_IN') {
            if (msg.levelIdx === levelRef.current) {
              const letter = String.fromCharCode(65 + msg.optionIdx);
              setPartnerToast((prev) => ({
                text: `🔒 ${partnerNameRef.current} loggte ${letter} ein!`,
                seq: (prev?.seq ?? 0) + 1,
              }));
              applyLockInRef.current(msg.optionIdx, msg.levelIdx);
            }
          } else if (msg.type === 'NEXT_LEVEL') {
            goToNextLevelRef.current(msg.nextLevelIdx);
          } else if (msg.type === 'WALK_AWAY_PROPOSE') {
            if (msg.levelIdx === levelRef.current) {
              setWalkAwayState('opp');
            }
          } else if (msg.type === 'WALK_AWAY_CANCEL') {
            setWalkAwayState('none');
          } else if (msg.type === 'WALK_AWAY_CONFIRM') {
            setFinalPrize(msg.prize);
            setEndReason('walkaway');
            setWalkAwayState('none');
            playSuccessFanfare(soundRef.current);
            setPhase('RESULT');
          }
        },
        (reason) => {
          if (phaseRef.current !== 'SETUP') {
            setPartnerDisconnect({ reason });
          }
        },
      );
      transportRef.current = transport;
    }, 350);

    return () => {
      window.clearTimeout(timer);
      closeConnection();
      stopSpeech();
    };
  }, [roomCode, reconnectNonce, closeConnection]);

  useEffect(() => {
    transportRef.current?.triggerHello();
  }, [playerName, mode]);

  // Speak new question aloud when shown
  useEffect(() => {
    if (phase === 'PLAYING' && currentQuestion) {
      stopSpeech();
      speakGerman(
        `Für ${formatEuro(MONEY_LADDER[levelIdx])}: ${currentQuestion.question}`,
        voiceRef.current,
      );
    }
  }, [phase, currentQuestion, levelIdx]);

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
    beginMatch(seed, mode);
    transportRef.current?.send({
      type: 'START_MATCH',
      senderId: transportRef.current.senderId,
      seed,
      mode,
    });
  };

  const handleVote = (optionIdx: number) => {
    if (phase !== 'PLAYING' || eliminated.includes(optionIdx)) return;
    const next = myVote === optionIdx ? null : optionIdx;
    setMyVote(next);
    playCardFlip(soundEnabled);
    transportRef.current?.send({
      type: 'VOTE',
      senderId: transportRef.current.senderId,
      levelIdx,
      optionIdx: next,
    });
  };

  const handleUseLifeline = (lifeline: LifelineKey) => {
    if (phase !== 'PLAYING' || lifelines[lifeline]) return;
    applyLifeline(lifeline, levelIdx);
    transportRef.current?.send({
      type: 'USE_LIFELINE',
      senderId: transportRef.current.senderId,
      levelIdx,
      lifeline,
    });
  };

  const handleLockIn = (optionIdx: number) => {
    if (phase !== 'PLAYING') return;
    applyLockIn(optionIdx, levelIdx);
    transportRef.current?.send({
      type: 'LOCK_IN',
      senderId: transportRef.current.senderId,
      levelIdx,
      optionIdx,
    });
  };

  const handleAfterReveal = () => {
    if (!currentQuestion || lockedIndex === null) return;
    const correct = lockedIndex === currentQuestion.correctIndex;
    if (correct) {
      if (levelIdx >= MONEY_LADDER.length - 1) {
        setFinalPrize(MONEY_LADDER[MONEY_LADDER.length - 1]);
        setEndReason('won');
        setPhase('RESULT');
      } else {
        const nextLvl = levelIdx + 1;
        goToNextLevel(nextLvl);
        transportRef.current?.send({
          type: 'NEXT_LEVEL',
          senderId: transportRef.current.senderId,
          nextLevelIdx: nextLvl,
        });
      }
    } else {
      setFinalPrize(getGuaranteedAmount(levelIdx));
      setEndReason('wrong');
      setPhase('RESULT');
    }
  };

  const handleWalkAwayPropose = () => {
    const prize = getWalkAwayAmount(levelIdx);
    if (prize <= 0 || phase !== 'PLAYING') return;
    setWalkAwayState('me');
    transportRef.current?.send({
      type: 'WALK_AWAY_PROPOSE',
      senderId: transportRef.current.senderId,
      levelIdx,
    });
  };

  const handleWalkAwayCancel = () => {
    setWalkAwayState('none');
    transportRef.current?.send({
      type: 'WALK_AWAY_CANCEL',
      senderId: transportRef.current.senderId,
    });
  };

  const handleWalkAwayConfirm = () => {
    const prize = getWalkAwayAmount(levelIdx);
    setFinalPrize(prize);
    setEndReason('walkaway');
    setWalkAwayState('none');
    playSuccessFanfare(soundEnabled);
    setPhase('RESULT');
    transportRef.current?.send({
      type: 'WALK_AWAY_CONFIRM',
      senderId: transportRef.current.senderId,
      prize,
    });
  };

  const codeCheck = validateRoomCode(roomCode);
  const normCode = codeCheck.normalized;
  const isCodeMatch = codeCheck.valid && syncStatus === 'connected' && partnerRoomCode === normCode;
  const bothAgree = myVote !== null && oppVote !== null && myVote === oppVote;
  const disagree = myVote !== null && oppVote !== null && myVote !== oppVote;
  const walkAwayPrize = getWalkAwayAmount(levelIdx);

  return (
    <div className="ea-app ea-p2p-app ea-wwm-app">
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
          <span className="ea-header-title">💎 Wer wird Millionär</span>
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
                <span style={{ fontSize: '3rem' }} aria-hidden="true">💎🏆</span>
                <div>
                  <h1 className="ea-setup-hero-title">Wer wird Millionär (Koop)</h1>
                  <p className="ea-setup-hero-sub">
                    Spielt gemeinsam um 1.000.000 €! Schlagt Antworten vor, teilt 4 Joker und loggt
                    gemeinsam ein!
                  </p>
                </div>
              </div>

              <section className="ea-setup-section" aria-label="Schwierigkeit">
                <h2 className="ea-setup-label">Ausgabe wählen</h2>
                <div className="ea-qd-ages">
                  <button
                    type="button"
                    className={`ea-pill-btn${mode === 'classic' ? ' is-selected' : ''}`}
                    onClick={() => setMode('classic')}
                  >
                    🎓 Klassisch (Erwachsene / Familie)
                  </button>
                  <button
                    type="button"
                    className={`ea-pill-btn${mode === 'kids' ? ' is-selected' : ''}`}
                    onClick={() => setMode('kids')}
                  >
                    🌟 Kinder-Edition (ab 8 J.)
                  </button>
                </div>
              </section>

              <section className="ea-setup-section" aria-label="Raumcode und Name">
                <h2 className="ea-setup-label">Raumcode &amp; dein Name</h2>
                <div className="ea-wie-setup-row">
                  <div className="ea-wie-field">
                    <label htmlFor="wwm-room-code">Raumcode (auf beiden Geräten gleich)</label>
                    <div className="ea-wie-code-input-wrap">
                      <input
                        id="wwm-room-code"
                        type="text"
                        className="ea-player-input ea-wie-code-input"
                        value={roomCode}
                        maxLength={8}
                        onChange={(e) => {
                          setStartError(null);
                          setPartnerRoomCode(null);
                          setRoomCode(e.target.value.toUpperCase().slice(0, 8));
                        }}
                        placeholder="z.B. GOLD42"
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
                    <label htmlFor="wwm-player-name">Dein Name</label>
                    <input
                      id="wwm-player-name"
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
                      <strong>{partnerName}</strong> ist im Team!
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
                  {isCodeMatch ? `Mit ${partnerName} um die Million!` : 'Raumcode prüfen & starten'}
                </button>
              </div>
            </div>
          </div>
        )}

        {(phase === 'PLAYING' || phase === 'REVEAL') && currentQuestion && (
          <div className="ea-wwm-layout">
            <div className="ea-wwm-main">
              {/* Header badge & shared lifelines */}
              <div className="ea-wwm-top">
                <div className="ea-wwm-level-badge">
                  <span>Stufe {levelIdx + 1} / 15</span>
                  <strong>{formatEuro(MONEY_LADDER[levelIdx])}</strong>
                </div>
                <div className="ea-wwm-lifelines" aria-label="Gemeinsame Joker">
                  <button
                    type="button"
                    className={`ea-wwm-joker${lifelines.fifty ? ' is-used' : ''}`}
                    disabled={lifelines.fifty || phase !== 'PLAYING'}
                    onClick={() => handleUseLifeline('fifty')}
                  >
                    50:50
                  </button>
                  <button
                    type="button"
                    className={`ea-wwm-joker${lifelines.audience ? ' is-used' : ''}`}
                    disabled={lifelines.audience || phase !== 'PLAYING'}
                    onClick={() => handleUseLifeline('audience')}
                  >
                    👥 Publikum
                  </button>
                  <button
                    type="button"
                    className={`ea-wwm-joker${lifelines.expert ? ' is-used' : ''}`}
                    disabled={lifelines.expert || phase !== 'PLAYING'}
                    onClick={() => handleUseLifeline('expert')}
                  >
                    📞 Experte
                  </button>
                  <button
                    type="button"
                    className={`ea-wwm-joker${lifelines.swap ? ' is-used' : ''}`}
                    disabled={lifelines.swap || phase !== 'PLAYING'}
                    onClick={() => handleUseLifeline('swap')}
                  >
                    🔄 Tauschen
                  </button>
                </div>
              </div>

              {partnerToast && (
                <div className="ea-opp-toast" key={`wwm-toast-${partnerToast.seq}`} role="status">
                  {partnerToast.text}
                </div>
              )}

              {/* Studio question box */}
              <div className="ea-wwm-question-card">
                <p className="ea-wwm-question-text">{currentQuestion.question}</p>
              </div>

              {/* Audience poll visualization */}
              {audiencePoll && (
                <div className="ea-wwm-poll" aria-label="Publikumsumfrage">
                  {audiencePoll.map((pct, i) => (
                    <div key={i} className="ea-wwm-poll-col">
                      <span className="ea-wwm-poll-pct">{pct}%</span>
                      <div className="ea-wwm-poll-track">
                        <div className="ea-wwm-poll-bar" style={{ height: `${pct}%` }} />
                      </div>
                      <span className="ea-wwm-poll-lbl">{String.fromCharCode(65 + i)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Expert hint */}
              {showExpert && (
                <div className="ea-wwm-expert" role="note">
                  <strong>📞 Experten-Tipp:</strong> {currentQuestion.hint}
                </div>
              )}

              {/* 4 Answer options with Koop vote badges */}
              <div className="ea-wwm-options">
                {currentQuestion.options.map((opt, idx) => {
                  const isElim = eliminated.includes(idx);
                  const isMyPick = myVote === idx;
                  const isOppPick = oppVote === idx;
                  let cls = 'ea-wwm-option';
                  if (isElim) cls += ' is-eliminated';
                  if (phase === 'REVEAL') {
                    if (idx === currentQuestion.correctIndex) cls += ' is-correct';
                    else if (idx === lockedIndex) cls += ' is-wrong';
                  } else if (isMyPick && isOppPick) {
                    cls += ' is-agreed';
                  } else if (isMyPick || isOppPick) {
                    cls += ' is-voted';
                  }
                  return (
                    <button
                      key={`${currentQuestion.id}-${idx}`}
                      type="button"
                      className={cls}
                      disabled={isElim || phase !== 'PLAYING'}
                      onClick={() => handleVote(idx)}
                    >
                      <span className="ea-wwm-opt-key">{String.fromCharCode(65 + idx)}:</span>
                      <span className="ea-wwm-opt-text">{isElim ? '—' : opt}</span>
                      <span className="ea-wwm-votes">
                        {isMyPick && <span className="ea-wwm-vote-badge is-me">Du</span>}
                        {isOppPick && (
                          <span className="ea-wwm-vote-badge is-opp">{partnerName}</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Koop Lock-In & Walk Away bar */}
              {phase === 'PLAYING' && (
                <div className="ea-wwm-action-bar">
                  {bothAgree && myVote !== null && (
                    <button
                      type="button"
                      className="ea-btn ea-wwm-lock-btn is-agreed"
                      onClick={() => handleLockIn(myVote)}
                    >
                      ✅ Einig! {String.fromCharCode(65 + myVote)} gemeinsam einloggen
                    </button>
                  )}

                  {disagree && myVote !== null && (
                    <div className="ea-wwm-disagree">
                      <span>⚠️ Ihr seid uneinig – stimmt euch ab!</span>
                      <button
                        type="button"
                        className="ea-btn ea-wwm-lock-btn is-warn"
                        onClick={() => handleLockIn(myVote)}
                      >
                        Trotzdem {String.fromCharCode(65 + myVote)} einloggen
                      </button>
                    </div>
                  )}

                  {!bothAgree && !disagree && (
                    <p className="ea-wwm-vote-hint">
                      {myVote !== null
                        ? `Du hast ${String.fromCharCode(65 + myVote)} vorgeschlagen – warte auf ${partnerName}…`
                        : oppVote !== null
                          ? `${partnerName} schlägt ${String.fromCharCode(65 + oppVote)} vor – tippe deine Wahl an!`
                          : 'Tippt beide eine Antwort an, um gemeinsam einzuloggen!'}
                    </p>
                  )}

                  {walkAwayPrize > 0 && walkAwayState === 'none' && (
                    <button
                      type="button"
                      className="ea-pill-btn"
                      onClick={handleWalkAwayPropose}
                    >
                      💰 {formatEuro(walkAwayPrize)} mitnehmen
                    </button>
                  )}

                  {walkAwayState === 'me' && (
                    <div className="ea-wwm-disagree">
                      <span>⏳ Warte, ob {partnerName} {formatEuro(walkAwayPrize)} sichern möchte…</span>
                      <button type="button" className="ea-pill-btn" onClick={handleWalkAwayCancel}>
                        Abbrechen
                      </button>
                    </div>
                  )}

                  {walkAwayState === 'opp' && (
                    <div className="ea-wwm-disagree">
                      <span>
                        💰 {partnerName} möchte mit <strong>{formatEuro(walkAwayPrize)}</strong> aufhören!
                      </span>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="ea-btn ea-btn-primary"
                          onClick={handleWalkAwayConfirm}
                        >
                          Ja, sichern!
                        </button>
                        <button type="button" className="ea-pill-btn" onClick={handleWalkAwayCancel}>
                          Weiterspielen
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {phase === 'REVEAL' && lockedIndex !== null && (
                <div className="ea-wwm-reveal">
                  <p>
                    {lockedIndex === currentQuestion.correctIndex
                      ? `✅ Richtig! ${currentQuestion.explanation}`
                      : `❌ Leider falsch! Richtig war ${String.fromCharCode(65 + currentQuestion.correctIndex)}: ${currentQuestion.options[currentQuestion.correctIndex]}. ${currentQuestion.explanation}`}
                  </p>
                  <button
                    type="button"
                    className="ea-btn ea-btn-primary"
                    onClick={handleAfterReveal}
                  >
                    {lockedIndex === currentQuestion.correctIndex
                      ? levelIdx >= MONEY_LADDER.length - 1
                        ? 'Million feiern! 🏆'
                        : `Weiter zu ${formatEuro(MONEY_LADDER[levelIdx + 1])} →`
                      : 'Ergebnis anzeigen'}
                  </button>
                </div>
              )}
            </div>

            {/* 15-Level Money Ladder */}
            <aside className="ea-wwm-ladder" aria-label="Gewinnstufen">
              {MONEY_LADDER.slice()
                .reverse()
                .map((amt, revIdx) => {
                  const idx = MONEY_LADDER.length - 1 - revIdx;
                  const isCurrent = idx === levelIdx;
                  const isPassed = idx < levelIdx;
                  const isSafe = (SAFETY_LEVEL_INDICES as readonly number[]).includes(idx);
                  return (
                    <div
                      key={amt}
                      className={`ea-wwm-rung${isCurrent ? ' is-current' : ''}${isPassed ? ' is-passed' : ''}${isSafe ? ' is-safe' : ''}`}
                    >
                      <span className="ea-wwm-rung-num">{idx + 1}</span>
                      <span className="ea-wwm-rung-amt">{formatEuro(amt)}</span>
                    </div>
                  );
                })}
            </aside>
          </div>
        )}

        {phase === 'RESULT' && (
          <div className="ea-setup-wrapper">
            <div className="ea-setup-card ea-p2p-result">
              <span style={{ fontSize: '4rem' }} aria-hidden="true">
                {endReason === 'won' ? '🏆' : endReason === 'walkaway' ? '💰' : '💎'}
              </span>
              <h1 className="ea-victory-title">
                {endReason === 'won'
                  ? 'Millionäre!'
                  : endReason === 'walkaway'
                    ? 'Stark gesichert!'
                    : 'Schade – knapp daneben!'}
              </h1>
              <p className="ea-victory-subtitle">
                Euer gemeinsamer Gewinn mit {partnerName}:{' '}
                <strong>{formatEuro(finalPrize ?? 0)}</strong>
              </p>
              <div className="ea-victory-actions">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={() => {
                    const seed = `${normCode}-${Date.now().toString(36)}`;
                    beginMatch(seed, mode);
                    transportRef.current?.send({
                      type: 'REMATCH',
                      senderId: transportRef.current.senderId,
                      seed,
                      mode,
                    });
                  }}
                >
                  Nochmal spielen!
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
