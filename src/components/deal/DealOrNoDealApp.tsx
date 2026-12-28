import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateRoomCode, validateRoomCode } from '../../data/werIstEs';
import {
  calculateBankerOffer,
  DEAL_VALUES,
  generateBriefcases,
  getRemainingToOpen,
  ROUND_OPEN_COUNTS,
  type Briefcase,
} from '../../engine/dealOrNoDeal';
import { formatEuro } from '../../engine/millionaire';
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

type DealPhase = 'SETUP' | 'PICK_OWN' | 'OPENING' | 'BANK_OFFER' | 'FINAL_SWAP' | 'RESULT';
type BankerVote = 'deal' | 'nodeal' | null;
type SwapVote = 'keep' | 'swap' | null;

type DealMessage =
  | { type: 'HELLO'; senderId: string; name: string; roomCode: string }
  | { type: 'START_MATCH'; senderId: string; seed: string }
  | {
      type: 'SYNC_STATE';
      senderId: string;
      seed: string;
      phase: Exclude<DealPhase, 'SETUP'>;
      yourPlayer1: boolean;
      cases: Briefcase[];
      ownCaseNum: number | null;
      roundIdx: number;
      openedCount: number;
      lastOpened: { number: number; value: number } | null;
      bankOffer: number | null;
      pastOffers: number[];
      hostBankVote: BankerVote;
      guestBankVote: BankerVote;
      hostSwapVote: SwapVote;
      guestSwapVote: SwapVote;
      wonAmount: number | null;
      endMode: 'deal' | 'keep' | 'swap' | null;
    }
  | { type: 'PICK_OWN_CASE'; senderId: string; caseNum: number }
  | { type: 'OPEN_CASE'; senderId: string; caseNum: number }
  | { type: 'BANK_VOTE'; senderId: string; vote: BankerVote }
  | { type: 'ACCEPT_DEAL'; senderId: string; amount: number }
  | { type: 'CONTINUE_NO_DEAL'; senderId: string }
  | { type: 'SWAP_VOTE'; senderId: string; vote: SwapVote }
  | { type: 'RESOLVE_SWAP'; senderId: string; choice: 'keep' | 'swap' }
  | { type: 'REMATCH'; senderId: string; seed: string };

export interface DealOrNoDealAppProps {
  onBackToLauncher: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function DealOrNoDealApp({
  onBackToLauncher,
  darkMode = false,
  onToggleDarkMode,
}: DealOrNoDealAppProps) {
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [playerName, setPlayerName] = useState<string>('Spieler 1');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [phase, setPhase] = useState<DealPhase>('SETUP');

  // Connection state
  const transportRef = useRef<RoomTransport<DealMessage> | null>(null);
  const [syncStatus, setSyncStatus] = useState<RoomSyncStatus>('disconnected');
  const [partnerName, setPartnerName] = useState('Mitspieler');
  const [partnerRoomCode, setPartnerRoomCode] = useState<string | null>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [mySenderId, setMySenderId] = useState<string>('');
  const [assignedPlayer1, setAssignedPlayer1] = useState<boolean | null>(null);
  const [partnerDisconnect, setPartnerDisconnect] = useState<{
    reason: PartnerDisconnectReason;
  } | null>(null);
  const [reconnectNonce, setReconnectNonce] = useState(0);
  const [startError, setStartError] = useState<string | null>(null);

  // Match state
  const [matchSeed, setMatchSeed] = useState<string>(roomCode);
  const [cases, setCases] = useState<Briefcase[]>(() => generateBriefcases(roomCode));
  const [ownCaseNum, setOwnCaseNum] = useState<number | null>(null);
  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [openedCount, setOpenedCount] = useState<number>(0);
  const [lastOpened, setLastOpened] = useState<{ number: number; value: number } | null>(null);
  const [bankOffer, setBankOffer] = useState<number | null>(null);
  const [pastOffers, setPastOffers] = useState<number[]>([]);
  const [myBankVote, setMyBankVote] = useState<BankerVote>(null);
  const [oppBankVote, setOppBankVote] = useState<BankerVote>(null);
  const [mySwapVote, setMySwapVote] = useState<SwapVote>(null);
  const [oppSwapVote, setOppSwapVote] = useState<SwapVote>(null);
  const [wonAmount, setWonAmount] = useState<number | null>(null);
  const [endMode, setEndMode] = useState<'deal' | 'keep' | 'swap' | null>(null);

  const [lastOpenedSeq, setLastOpenedSeq] = useState(0);
  const [lastOpenedBy, setLastOpenedBy] = useState<string>('');
  // Refs for callbacks
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const voiceRef = useRef(voiceEnabled);
  voiceRef.current = voiceEnabled;
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const partnerNameRef = useRef(partnerName);
  partnerNameRef.current = partnerName;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const seedRef = useRef(matchSeed);
  seedRef.current = matchSeed;
  const casesRef = useRef(cases);
  casesRef.current = cases;
  const ownRef = useRef(ownCaseNum);
  ownRef.current = ownCaseNum;
  const roundRef = useRef(roundIdx);
  roundRef.current = roundIdx;
  const openedRef = useRef(openedCount);
  openedRef.current = openedCount;
  const lastOpenedRef = useRef(lastOpened);
  lastOpenedRef.current = lastOpened;
  const offerRef = useRef(bankOffer);
  offerRef.current = bankOffer;
  const pastOffersRef = useRef(pastOffers);
  pastOffersRef.current = pastOffers;
  const myBVRef = useRef(myBankVote);
  myBVRef.current = myBankVote;
  const oppBVRef = useRef(oppBankVote);
  oppBVRef.current = oppBankVote;
  const mySVRef = useRef(mySwapVote);
  mySVRef.current = mySwapVote;
  const oppSVRef = useRef(oppSwapVote);
  oppSVRef.current = oppSwapVote;
  const wonRef = useRef(wonAmount);
  wonRef.current = wonAmount;
  const endModeRef = useRef(endMode);
  endModeRef.current = endMode;

  const iAmPlayer1 = useMemo(() => {
    if (assignedPlayer1 !== null) return assignedPlayer1;
    if (!mySenderId || !partnerId) return true;
    return mySenderId < partnerId;
  }, [assignedPlayer1, mySenderId, partnerId]);

  const iAmP1Ref = useRef(iAmPlayer1);
  iAmP1Ref.current = iAmPlayer1;

  // Alternating turn for opening briefcases
  const activePickerIsP1 = openedCount % 2 === 0;
  const isMyOpeningTurn = phase === 'OPENING' && activePickerIsP1 === iAmPlayer1;
  const remainingThisRound = getRemainingToOpen(openedCount, roundIdx);

  const openedValuesSet = useMemo(
    () => new Set(cases.filter((c) => c.opened).map((c) => c.value)),
    [cases],
  );
  const lowValues = DEAL_VALUES.slice(0, 8);
  const highValues = DEAL_VALUES.slice(8);
  const ownCase = useMemo(
    () => cases.find((c) => c.number === ownCaseNum) ?? null,
    [cases, ownCaseNum],
  );
  const otherUnopenedCase = useMemo(
    () => cases.find((c) => !c.opened && c.number !== ownCaseNum) ?? null,
    [cases, ownCaseNum],
  );

  const closeConnection = useCallback(() => {
    if (transportRef.current) {
      transportRef.current.close();
      transportRef.current = null;
    }
    setSyncStatus('disconnected');
    setPartnerRoomCode(null);
    setPartnerId(null);
  }, []);

  const beginMatch = useCallback((seed: string) => {
    setMatchSeed(seed);
    setCases(generateBriefcases(seed));
    setOwnCaseNum(null);
    setRoundIdx(0);
    setOpenedCount(0);
    setLastOpened(null);
    setBankOffer(null);
    setPastOffers([]);
    setMyBankVote(null);
    setOppBankVote(null);
    setMySwapVote(null);
    setOppSwapVote(null);
    setWonAmount(null);
    setEndMode(null);
    setPartnerDisconnect(null);
    setPhase('PICK_OWN');
    playCardFlip(soundRef.current);
  }, []);

  const beginMatchRef = useRef(beginMatch);
  beginMatchRef.current = beginMatch;

  const applyOpenCase = useCallback((caseNum: number, actor?: string) => {
    const prevCases = casesRef.current;
    const target = prevCases.find((c) => c.number === caseNum);
    if (!target || target.opened || caseNum === ownRef.current) return;

    const nextCases = prevCases.map((c) => (c.number === caseNum ? { ...c, opened: true } : c));
    const nextOpenedCount = openedRef.current + 1;
    setCases(nextCases);
    setOpenedCount(nextOpenedCount);
    setLastOpened({ number: target.number, value: target.value });
    setLastOpenedSeq((s) => s + 1);
    setLastOpenedBy(actor ?? partnerNameRef.current);

    if (target.value >= 25000) {
      playGentleMiss(soundRef.current);
      speakGerman(`Oh nein! Koffer ${target.number}: ${formatEuro(target.value)}!`, voiceRef.current);
    } else if (target.value <= 250) {
      playSuccessFanfare(soundRef.current);
      speakGerman(`Super! Koffer ${target.number}: nur ${formatEuro(target.value)}!`, voiceRef.current);
    } else {
      playCardFlip(soundRef.current);
    }

    if (getRemainingToOpen(nextOpenedCount, roundRef.current) === 0) {
      const offer = calculateBankerOffer(nextCases, roundRef.current);
      setBankOffer(offer);
      setPastOffers((prev) => [...prev, offer]);
      setMyBankVote(null);
      setOppBankVote(null);
      setPhase('BANK_OFFER');
      speakGerman(`Die Bank bietet ${formatEuro(offer)}! Deal oder No Deal?`, voiceRef.current);
    }
  }, []);

  const applyOpenCaseRef = useRef(applyOpenCase);
  applyOpenCaseRef.current = applyOpenCase;

  const applyContinueNoDeal = useCallback(() => {
    setMyBankVote(null);
    setOppBankVote(null);
    if (roundRef.current + 1 >= ROUND_OPEN_COUNTS.length) {
      setMySwapVote(null);
      setOppSwapVote(null);
      setPhase('FINAL_SWAP');
    } else {
      setRoundIdx((r) => r + 1);
      setPhase('OPENING');
    }
    playCardFlip(soundRef.current);
  }, []);

  const applyContinueRef = useRef(applyContinueNoDeal);
  applyContinueRef.current = applyContinueNoDeal;

  const applyResolveSwap = useCallback((choice: 'keep' | 'swap') => {
    const curCases = casesRef.current;
    const own = curCases.find((c) => c.number === ownRef.current);
    const other = curCases.find((c) => !c.opened && c.number !== ownRef.current);
    const prize = choice === 'keep' ? own?.value ?? 0 : other?.value ?? 0;
    setWonAmount(prize);
    setEndMode(choice);
    setPhase('RESULT');
    if (prize >= 25000) playVictoryFanfare(soundRef.current);
    else playSuccessFanfare(soundRef.current);
    speakGerman(`Ihr gewinnt ${formatEuro(prize)}!`, voiceRef.current);
  }, []);

  const applyResolveSwapRef = useRef(applyResolveSwap);
  applyResolveSwapRef.current = applyResolveSwap;

  // Live P2P connection
  useEffect(() => {
    const check = validateRoomCode(roomCode);
    const norm = check.normalized;
    setPartnerRoomCode(null);
    setAssignedPlayer1(null);
    setPartnerDisconnect(null);
    if (!check.valid) {
      closeConnection();
      return;
    }
    setSyncStatus('connecting');

    const timer = window.setTimeout(() => {
      closeConnection();
      const transport = createRoomTransport<DealMessage>(
        `fantasie-spielewelt-deal-${norm}`,
        'dnd',
        (senderId) => ({
          type: 'HELLO',
          senderId,
          name: playerNameRef.current.trim() || 'Spieler',
          roomCode: norm,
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
                phase: phaseRef.current,
                yourPlayer1: !iAmP1Ref.current,
                cases: casesRef.current,
                ownCaseNum: ownRef.current,
                roundIdx: roundRef.current,
                openedCount: openedRef.current,
                lastOpened: lastOpenedRef.current,
                bankOffer: offerRef.current,
                pastOffers: pastOffersRef.current,
                hostBankVote: myBVRef.current,
                guestBankVote: oppBVRef.current,
                hostSwapVote: mySVRef.current,
                guestSwapVote: oppSVRef.current,
                wonAmount: wonRef.current,
                endMode: endModeRef.current,
              });
            }
          } else if (msg.type === 'START_MATCH' || msg.type === 'REMATCH') {
            setAssignedPlayer1(null);
            beginMatchRef.current(msg.seed);
          } else if (msg.type === 'SYNC_STATE') {
            setAssignedPlayer1(msg.yourPlayer1);
            setMatchSeed(msg.seed);
            setCases(msg.cases);
            setOwnCaseNum(msg.ownCaseNum);
            setRoundIdx(msg.roundIdx);
            setOpenedCount(msg.openedCount);
            setLastOpened(msg.lastOpened);
            setBankOffer(msg.bankOffer);
            setPastOffers(msg.pastOffers);
            setMyBankVote(msg.guestBankVote);
            setOppBankVote(msg.hostBankVote);
            setMySwapVote(msg.guestSwapVote);
            setOppSwapVote(msg.hostSwapVote);
            setWonAmount(msg.wonAmount);
            setEndMode(msg.endMode);
            setPartnerDisconnect(null);
            setPhase(msg.phase);
          } else if (msg.type === 'PICK_OWN_CASE') {
            setOwnCaseNum(msg.caseNum);
            setPhase('OPENING');
            playCardFlip(soundRef.current);
          } else if (msg.type === 'OPEN_CASE') {
            applyOpenCaseRef.current(msg.caseNum);
          } else if (msg.type === 'BANK_VOTE') {
            setOppBankVote(msg.vote);
          } else if (msg.type === 'ACCEPT_DEAL') {
            setWonAmount(msg.amount);
            setEndMode('deal');
            setPhase('RESULT');
            playVictoryFanfare(soundRef.current);
            speakGerman(`Deal! Ihr gewinnt ${formatEuro(msg.amount)}!`, voiceRef.current);
          } else if (msg.type === 'CONTINUE_NO_DEAL') {
            applyContinueRef.current();
          } else if (msg.type === 'SWAP_VOTE') {
            setOppSwapVote(msg.vote);
          } else if (msg.type === 'RESOLVE_SWAP') {
            applyResolveSwapRef.current(msg.choice);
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
  }, [playerName]);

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
    setAssignedPlayer1(null);
    beginMatch(seed);
    transportRef.current?.send({
      type: 'START_MATCH',
      senderId: transportRef.current.senderId,
      seed,
    });
  };

  const handleCaseClick = (caseNum: number) => {
    if (phase === 'PICK_OWN' && iAmPlayer1) {
      setOwnCaseNum(caseNum);
      setPhase('OPENING');
      playCardFlip(soundEnabled);
      transportRef.current?.send({
        type: 'PICK_OWN_CASE',
        senderId: transportRef.current.senderId,
        caseNum,
      });
    } else if (phase === 'OPENING' && isMyOpeningTurn) {
      if (caseNum === ownCaseNum) return;
      applyOpenCase(caseNum, 'Du');
      transportRef.current?.send({
        type: 'OPEN_CASE',
        senderId: transportRef.current.senderId,
        caseNum,
      });
    }
  };

  const handleBankVote = (vote: 'deal' | 'nodeal') => {
    const next: BankerVote = myBankVote === vote ? null : vote;
    setMyBankVote(next);
    playCardFlip(soundEnabled);
    transportRef.current?.send({
      type: 'BANK_VOTE',
      senderId: transportRef.current.senderId,
      vote: next,
    });
  };

  const handleConfirmDeal = () => {
    const amount = bankOffer ?? 0;
    setWonAmount(amount);
    setEndMode('deal');
    setPhase('RESULT');
    playVictoryFanfare(soundEnabled);
    speakGerman(`Deal! Ihr gewinnt ${formatEuro(amount)}!`, voiceEnabled);
    transportRef.current?.send({
      type: 'ACCEPT_DEAL',
      senderId: transportRef.current.senderId,
      amount,
    });
  };

  const handleConfirmNoDeal = () => {
    applyContinueNoDeal();
    transportRef.current?.send({
      type: 'CONTINUE_NO_DEAL',
      senderId: transportRef.current.senderId,
    });
  };

  const handleSwapVote = (vote: 'keep' | 'swap') => {
    const next: SwapVote = mySwapVote === vote ? null : vote;
    setMySwapVote(next);
    playCardFlip(soundEnabled);
    transportRef.current?.send({
      type: 'SWAP_VOTE',
      senderId: transportRef.current.senderId,
      vote: next,
    });
  };

  const handleConfirmSwap = (choice: 'keep' | 'swap') => {
    applyResolveSwap(choice);
    transportRef.current?.send({
      type: 'RESOLVE_SWAP',
      senderId: transportRef.current.senderId,
      choice,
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
          <span className="ea-header-title">💼 Deal or No Deal</span>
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
                <span style={{ fontSize: '3rem' }} aria-hidden="true">💼💰</span>
                <div>
                  <h1 className="ea-setup-hero-title">Deal or No Deal (Koop)</h1>
                  <p className="ea-setup-hero-sub">
                    16 Koffer bis 250.000 €! Wählt euren Glückskoffer, öffnet abwechselnd Koffer und
                    stimmt gemeinsam über die Bankangebote ab!
                  </p>
                </div>
              </div>

              <section className="ea-setup-section" aria-label="Raumcode und Name">
                <h2 className="ea-setup-label">Raumcode &amp; dein Name</h2>
                <div className="ea-wie-setup-row">
                  <div className="ea-wie-field">
                    <label htmlFor="dnd-room-code">Raumcode (auf beiden Geräten gleich)</label>
                    <div className="ea-wie-code-input-wrap">
                      <input
                        id="dnd-room-code"
                        type="text"
                        className="ea-player-input ea-wie-code-input"
                        value={roomCode}
                        maxLength={8}
                        onChange={(e) => {
                          setStartError(null);
                          setPartnerRoomCode(null);
                          setRoomCode(e.target.value.toUpperCase().slice(0, 8));
                        }}
                        placeholder="z.B. DEAL42"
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
                    <label htmlFor="dnd-player-name">Dein Name</label>
                    <input
                      id="dnd-player-name"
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
                  {isCodeMatch
                    ? `Deal or No Deal mit ${partnerName} starten!`
                    : 'Raumcode prüfen & starten'}
                </button>
              </div>
            </div>
          </div>
        )}

        {(phase === 'PICK_OWN' || phase === 'OPENING' || phase === 'BANK_OFFER' || phase === 'FINAL_SWAP') && (
          <div className="ea-dnd-layout">
            {/* Left Blue Value Board */}
            <aside className="ea-dnd-board is-low" aria-label="Niedrige Beträge">
              {lowValues.map((val) => {
                const isJustOut = lastOpened?.value === val;
                return (
                  <div
                    key={isJustOut ? `${val}-${lastOpenedSeq}` : val}
                    className={`ea-dnd-val${openedValuesSet.has(val) ? ' is-out' : ''}${isJustOut ? ' is-just-out' : ''}`}
                  >
                    {formatEuro(val)}
                  </div>
                );
              })}
            </aside>

            {/* Center Stage */}
            <div className="ea-dnd-center">
              <div className="ea-p2p-turn-badge" style={{ width: '100%' }}>
                {phase === 'PICK_OWN' ? (
                  <strong>
                    {iAmPlayer1
                      ? '💼 Wähle euren Glückskoffer!'
                      : `⏳ ${partnerName} wählt euren Glückskoffer…`}
                  </strong>
                ) : phase === 'OPENING' ? (
                  <strong>
                    {isMyOpeningTurn
                      ? `Du bist dran – öffne einen Koffer! (noch ${remainingThisRound} vor dem Anruf)`
                      : `⏳ ${partnerName} wählt den nächsten Koffer… (noch ${remainingThisRound})`}
                  </strong>
                ) : phase === 'BANK_OFFER' ? (
                  <strong>☎️ Die Bank ruft an! (Runde {roundIdx + 1})</strong>
                ) : (
                  <strong>🔥 Finale Entscheidung: Behalten oder Tauschen?</strong>
                )}
              </div>

              {lastOpened && (
                <div
                  key={`lo-${lastOpenedSeq}`}
                  className={`ea-dnd-last is-pop${lastOpened.value >= 25000 ? ' is-high' : ' is-low'}`}
                  role="status"
                >
                  💼 <strong>{lastOpenedBy || 'Team'}</strong> öffnete Koffer{' '}
                  <strong>#{lastOpened.number}</strong>: <strong>{formatEuro(lastOpened.value)}</strong>
                </div>
              )}

              {(phase === 'PICK_OWN' || phase === 'OPENING') && (
                <div className="ea-dnd-grid" role="grid" aria-label="16 Geldkoffer">
                  {cases.map((c) => {
                    const isOwn = c.number === ownCaseNum;
                    const isJustOpened = lastOpened?.number === c.number && c.opened;
                    const canClick =
                      (phase === 'PICK_OWN' && iAmPlayer1) ||
                      (phase === 'OPENING' && isMyOpeningTurn && !c.opened && !isOwn);
                    return (
                      <button
                        key={isJustOpened ? `${c.number}-${lastOpenedSeq}` : c.number}
                        type="button"
                        className={`ea-dnd-case${c.opened ? ' is-opened' : ''}${isJustOpened ? ' is-just-opened' : ''}${isOwn ? ' is-own' : ''}${canClick ? ' is-can-pick' : ''}`}
                        disabled={!canClick}
                        onClick={() => handleCaseClick(c.number)}
                      >
                        <span className="ea-dnd-case-handle" aria-hidden="true" />
                        <span className="ea-dnd-case-num">
                          {c.opened ? formatEuro(c.value) : isOwn ? `💼 ${c.number}` : c.number}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {phase === 'BANK_OFFER' && bankOffer !== null && (
                <div className="ea-setup-card ea-dnd-offer-card">
                  <span style={{ fontSize: '2.5rem' }} aria-hidden="true">☎️💼</span>
                  <p style={{ margin: 0, fontWeight: 700 }}>Angebot der Bank:</p>
                  <div className="ea-dnd-offer-amt">{formatEuro(bankOffer)}</div>
                  {pastOffers.length > 1 && (
                    <p className="ea-wb-empty">
                      Frühere Angebote: {pastOffers.slice(0, -1).map(formatEuro).join(' · ')}
                    </p>
                  )}

                  <div className="ea-dnd-vote-row">
                    <button
                      type="button"
                      className={`ea-btn ea-dnd-deal-btn${myBankVote === 'deal' ? ' is-voted' : ''}`}
                      onClick={() => handleBankVote('deal')}
                    >
                      🤝 DEAL!
                      <span className="ea-wwm-votes">
                        {myBankVote === 'deal' && <span className="ea-wwm-vote-badge is-me">Du</span>}
                        {oppBankVote === 'deal' && (
                          <span className="ea-wwm-vote-badge is-opp">{partnerName}</span>
                        )}
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`ea-btn ea-dnd-nodeal-btn${myBankVote === 'nodeal' ? ' is-voted' : ''}`}
                      onClick={() => handleBankVote('nodeal')}
                    >
                      🚫 NO DEAL!
                      <span className="ea-wwm-votes">
                        {myBankVote === 'nodeal' && <span className="ea-wwm-vote-badge is-me">Du</span>}
                        {oppBankVote === 'nodeal' && (
                          <span className="ea-wwm-vote-badge is-opp">{partnerName}</span>
                        )}
                      </span>
                    </button>
                  </div>

                  {myBankVote === 'deal' && oppBankVote === 'deal' && (
                    <button
                      type="button"
                      className="ea-btn ea-wwm-lock-btn is-agreed"
                      onClick={handleConfirmDeal}
                    >
                      ✅ Einig! DEAL für {formatEuro(bankOffer)} annehmen!
                    </button>
                  )}
                  {myBankVote === 'nodeal' && oppBankVote === 'nodeal' && (
                    <button
                      type="button"
                      className="ea-btn ea-btn-primary"
                      onClick={handleConfirmNoDeal}
                    >
                      ✅ Einig! Weiter spielen (NO DEAL)!
                    </button>
                  )}
                  {myBankVote !== null && oppBankVote !== null && myBankVote !== oppBankVote && (
                    <p className="ea-wb-empty">⚠️ Ihr seid uneinig – stimmt euch gemeinsam ab!</p>
                  )}
                </div>
              )}

              {phase === 'FINAL_SWAP' && ownCase && otherUnopenedCase && (
                <div className="ea-setup-card ea-dnd-offer-card">
                  <p style={{ margin: 0, fontWeight: 700 }}>
                    Nur noch 2 Koffer im Spiel: Euer Glückskoffer <strong>#{ownCase.number}</strong> und
                    Koffer <strong>#{otherUnopenedCase.number}</strong>!
                  </p>
                  <div className="ea-dnd-vote-row">
                    <button
                      type="button"
                      className={`ea-btn ea-btn-mint${mySwapVote === 'keep' ? ' is-voted' : ''}`}
                      onClick={() => handleSwapVote('keep')}
                    >
                      💼 #{ownCase.number} behalten
                      <span className="ea-wwm-votes">
                        {mySwapVote === 'keep' && <span className="ea-wwm-vote-badge is-me">Du</span>}
                        {oppSwapVote === 'keep' && (
                          <span className="ea-wwm-vote-badge is-opp">{partnerName}</span>
                        )}
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`ea-btn ea-btn-primary${mySwapVote === 'swap' ? ' is-voted' : ''}`}
                      onClick={() => handleSwapVote('swap')}
                    >
                      🔄 Gegen #{otherUnopenedCase.number} tauschen
                      <span className="ea-wwm-votes">
                        {mySwapVote === 'swap' && <span className="ea-wwm-vote-badge is-me">Du</span>}
                        {oppSwapVote === 'swap' && (
                          <span className="ea-wwm-vote-badge is-opp">{partnerName}</span>
                        )}
                      </span>
                    </button>
                  </div>

                  {mySwapVote && oppSwapVote && mySwapVote === oppSwapVote && (
                    <button
                      type="button"
                      className="ea-btn ea-wwm-lock-btn is-agreed"
                      onClick={() => handleConfirmSwap(mySwapVote)}
                    >
                      ✅ Einig! Koffer jetzt öffnen!
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Right Gold Value Board */}
            <aside className="ea-dnd-board is-high" aria-label="Hohe Beträge">
              {highValues.map((val) => {
                const isJustOut = lastOpened?.value === val;
                return (
                  <div
                    key={isJustOut ? `${val}-${lastOpenedSeq}` : val}
                    className={`ea-dnd-val${openedValuesSet.has(val) ? ' is-out' : ''}${isJustOut ? ' is-just-out' : ''}`}
                  >
                    {formatEuro(val)}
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
                {(wonAmount ?? 0) >= 25000 ? '🏆' : '💼'}
              </span>
              <h1 className="ea-victory-title">
                {endMode === 'deal' ? 'DEAL! Glückwunsch!' : 'Koffer geöffnet!'}
              </h1>
              <p className="ea-victory-subtitle">
                Euer Gewinn: <strong>{formatEuro(wonAmount ?? 0)}</strong>
              </p>
              {ownCase && (
                <p>
                  In eurem Glückskoffer <strong>#{ownCase.number}</strong> waren:{' '}
                  <strong>{formatEuro(ownCase.value)}</strong>
                </p>
              )}
              <div className="ea-victory-actions">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={() => {
                    const seed = `${normCode}-${Date.now().toString(36)}`;
                    setAssignedPlayer1(null);
                    beginMatch(seed);
                    transportRef.current?.send({
                      type: 'REMATCH',
                      senderId: transportRef.current.senderId,
                      seed,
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
