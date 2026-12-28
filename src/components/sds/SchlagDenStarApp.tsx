import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateRoomCode, validateRoomCode } from '../../data/werIstEs';
import {
  buildSdsPlaylist,
  compareMiniGameScores,
  getTotalGamesForLength,
  getWinThreshold,
  isMatchball,
  MINI_GAME_META,
  SDS_LENGTH_OPTIONS,
  type MiniGameId,
  type SdsLength,
} from '../../engine/schlagDenStar';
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
import { SdsMiniGames, type MiniGameResult } from './SdsMiniGames';

type SdsPhase = 'SETUP' | 'GAME_INTRO' | 'PLAYING' | 'GAME_RESULT' | 'MATCH_RESULT';

interface GameHistoryItem {
  gameIdx: number;
  gameId: MiniGameId;
  points: number;
  winner: 'me' | 'opp' | 'draw';
  mySummary: string;
  oppSummary: string;
}

type SdsMessage =
  | { type: 'HELLO'; senderId: string; name: string; roomCode: string; length: SdsLength }
  | { type: 'START_SHOW'; senderId: string; seed: string; length: SdsLength }
  | {
      type: 'SYNC_STATE';
      senderId: string;
      seed: string;
      length: SdsLength;
      phase: Exclude<SdsPhase, 'SETUP'>;
      gameIdx: number;
      hostTotal: number;
      guestTotal: number;
      hostReady: boolean;
      guestReady: boolean;
      hostRes: MiniGameResult | null;
      guestRes: MiniGameResult | null;
      history: GameHistoryItem[];
    }
  | { type: 'READY'; senderId: string; gameIdx: number }
  | { type: 'MG_PROGRESS'; senderId: string; gameIdx: number; text: string }
  | { type: 'MG_DONE'; senderId: string; gameIdx: number; result: MiniGameResult }
  | { type: 'NEXT_GAME'; senderId: string; nextIdx: number }
  | { type: 'REMATCH'; senderId: string; seed: string; length: SdsLength };

export interface SchlagDenStarAppProps {
  onBackToLauncher: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function SchlagDenStarApp({
  onBackToLauncher,
  darkMode = false,
  onToggleDarkMode,
}: SchlagDenStarAppProps) {
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [playerName, setPlayerName] = useState<string>('Spieler 1');
  const [showLength, setShowLength] = useState<SdsLength>('short');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [phase, setPhase] = useState<SdsPhase>('SETUP');

  // Connection state
  const transportRef = useRef<RoomTransport<SdsMessage> | null>(null);
  const [syncStatus, setSyncStatus] = useState<RoomSyncStatus>('disconnected');
  const [partnerName, setPartnerName] = useState('Mitspieler');
  const [partnerRoomCode, setPartnerRoomCode] = useState<string | null>(null);
  const [partnerDisconnect, setPartnerDisconnect] = useState<{
    reason: PartnerDisconnectReason;
  } | null>(null);
  const [reconnectNonce, setReconnectNonce] = useState(0);
  const [startError, setStartError] = useState<string | null>(null);

  // Show state
  const [matchSeed, setMatchSeed] = useState<string>(roomCode);
  const [gameIdx, setGameIdx] = useState<number>(0);
  const [myTotal, setMyTotal] = useState<number>(0);
  const [oppTotal, setOppTotal] = useState<number>(0);
  const [myReady, setMyReady] = useState<boolean>(false);
  const [oppReady, setOppReady] = useState<boolean>(false);
  const [myRes, setMyRes] = useState<MiniGameResult | null>(null);
  const [oppRes, setOppRes] = useState<MiniGameResult | null>(null);
  const [history, setHistory] = useState<GameHistoryItem[]>([]);
  const [oppToast, setOppToast] = useState<{ text: string; seq: number } | null>(null);

  const scoredGameRef = useRef<number>(-1);

  // Refs
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const voiceRef = useRef(voiceEnabled);
  voiceRef.current = voiceEnabled;
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const partnerNameRef = useRef(partnerName);
  partnerNameRef.current = partnerName;
  const lengthRef = useRef(showLength);
  lengthRef.current = showLength;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const seedRef = useRef(matchSeed);
  seedRef.current = matchSeed;
  const gameIdxRef = useRef(gameIdx);
  gameIdxRef.current = gameIdx;
  const myTotalRef = useRef(myTotal);
  myTotalRef.current = myTotal;
  const oppTotalRef = useRef(oppTotal);
  oppTotalRef.current = oppTotal;
  const myReadyRef = useRef(myReady);
  myReadyRef.current = myReady;
  const oppReadyRef = useRef(oppReady);
  oppReadyRef.current = oppReady;
  const myResRef = useRef(myRes);
  myResRef.current = myRes;
  const oppResRef = useRef(oppRes);
  oppResRef.current = oppRes;
  const historyRef = useRef(history);
  historyRef.current = history;

  const totalGames = getTotalGamesForLength(showLength);
  const winThreshold = getWinThreshold(totalGames);
  const playlist = useMemo(
    () => buildSdsPlaylist(matchSeed, totalGames),
    [matchSeed, totalGames],
  );
  const currentGameId: MiniGameId = playlist[gameIdx] ?? 'quiz';
  const currentMeta = MINI_GAME_META[currentGameId];
  const currentPoints = gameIdx + 1;
  const matchball = isMatchball(myTotal, oppTotal, currentPoints, winThreshold);

  const closeConnection = useCallback(() => {
    if (transportRef.current) {
      transportRef.current.close();
      transportRef.current = null;
    }
    setSyncStatus('disconnected');
    setPartnerRoomCode(null);
  }, []);

  const beginShow = useCallback((seed: string, length: SdsLength) => {
    setMatchSeed(seed);
    setShowLength(length);
    setGameIdx(0);
    setMyTotal(0);
    setOppTotal(0);
    setMyReady(false);
    setOppReady(false);
    setMyRes(null);
    setOppRes(null);
    setHistory([]);
    setOppToast(null);
    setPartnerDisconnect(null);
    scoredGameRef.current = -1;
    setPhase('GAME_INTRO');
    playCardFlip(soundRef.current);
  }, []);

  const beginShowRef = useRef(beginShow);
  beginShowRef.current = beginShow;

  const startNextGame = useCallback((nextIdx: number) => {
    setGameIdx(nextIdx);
    setMyReady(false);
    setOppReady(false);
    setMyRes(null);
    setOppRes(null);
    setOppToast(null);
    setPhase('GAME_INTRO');
    playCardFlip(soundRef.current);
  }, []);

  const startNextGameRef = useRef(startNextGame);
  startNextGameRef.current = startNextGame;

  // Start mini-game automatically once both players are ready
  useEffect(() => {
    if (phase === 'GAME_INTRO' && myReady && oppReady) {
      setOppToast(null);
      setPhase('PLAYING');
      playSuccessFanfare(soundRef.current);
      speakGerman(
        `Spiel ${gameIdx + 1}: ${currentMeta.title} für ${currentPoints} ${currentPoints === 1 ? 'Punkt' : 'Punkte'}!`,
        voiceRef.current,
      );
    }
  }, [phase, myReady, oppReady, gameIdx, currentMeta.title, currentPoints]);

  // Finalize game score once both mini-game results arrive
  useEffect(() => {
    if (phase !== 'PLAYING' || !myRes || !oppRes) return;
    if (scoredGameRef.current === gameIdx) return;
    scoredGameRef.current = gameIdx;

    const w = compareMiniGameScores(
      currentGameId,
      myRes.score,
      myRes.timeMs,
      oppRes.score,
      oppRes.timeMs,
    );
    const pts = gameIdx + 1;
    if (w === 'me') {
      setMyTotal((t) => t + pts);
      playSuccessFanfare(soundRef.current);
    } else if (w === 'opp') {
      setOppTotal((t) => t + pts);
      playGentleMiss(soundRef.current);
    } else {
      playCardFlip(soundRef.current);
    }
    setHistory((prev) => [
      ...prev,
      {
        gameIdx,
        gameId: currentGameId,
        points: pts,
        winner: w,
        mySummary: myRes.summary,
        oppSummary: oppRes.summary,
      },
    ]);
    setPhase('GAME_RESULT');
  }, [phase, myRes, oppRes, gameIdx, currentGameId]);

  // Live P2P connection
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
      const transport = createRoomTransport<SdsMessage>(
        `fantasie-spielewelt-schlagdenstar-${norm}`,
        'sds',
        (senderId) => ({
          type: 'HELLO',
          senderId,
          name: playerNameRef.current.trim() || 'Spieler',
          roomCode: norm,
          length: lengthRef.current,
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
                length: lengthRef.current,
                phase: phaseRef.current,
                gameIdx: gameIdxRef.current,
                hostTotal: myTotalRef.current,
                guestTotal: oppTotalRef.current,
                hostReady: myReadyRef.current,
                guestReady: oppReadyRef.current,
                hostRes: myResRef.current,
                guestRes: oppResRef.current,
                history: historyRef.current,
              });
            }
          } else if (msg.type === 'START_SHOW' || msg.type === 'REMATCH') {
            beginShowRef.current(msg.seed, msg.length);
          } else if (msg.type === 'SYNC_STATE') {
            setMatchSeed(msg.seed);
            setShowLength(msg.length);
            setGameIdx(msg.gameIdx);
            setMyTotal(msg.guestTotal);
            setOppTotal(msg.hostTotal);
            setMyReady(msg.guestReady);
            setOppReady(msg.hostReady);
            setMyRes(msg.guestRes);
            setOppRes(msg.hostRes);
            setHistory(
              msg.history.map((h) => ({
                ...h,
                winner: h.winner === 'me' ? 'opp' : h.winner === 'opp' ? 'me' : 'draw',
                mySummary: h.oppSummary,
                oppSummary: h.mySummary,
              })),
            );
            setPartnerDisconnect(null);
            setPhase(msg.phase);
          } else if (msg.type === 'READY') {
            if (msg.gameIdx === gameIdxRef.current) {
              setOppReady(true);
              setOppToast((prev) => ({
                text: `✅ ${partnerNameRef.current} ist bereit!`,
                seq: (prev?.seq ?? 0) + 1,
              }));
            }
          } else if (msg.type === 'MG_PROGRESS') {
            if (msg.gameIdx === gameIdxRef.current) {
              setOppToast((prev) => ({
                text: `⚡ ${partnerNameRef.current}: ${msg.text}`,
                seq: (prev?.seq ?? 0) + 1,
              }));
            }
          } else if (msg.type === 'MG_DONE') {
            if (msg.gameIdx === gameIdxRef.current) {
              setOppRes(msg.result);
              setOppToast((prev) => ({
                text: `🏁 ${partnerNameRef.current} ist fertig!`,
                seq: (prev?.seq ?? 0) + 1,
              }));
            }
          } else if (msg.type === 'NEXT_GAME') {
            startNextGameRef.current(msg.nextIdx);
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
  }, [playerName, showLength]);

  const handleStartShow = () => {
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
    beginShow(seed, showLength);
    transportRef.current?.send({
      type: 'START_SHOW',
      senderId: transportRef.current.senderId,
      seed,
      length: showLength,
    });
  };

  const handleReady = () => {
    if (myReady) return;
    setMyReady(true);
    playCardFlip(soundEnabled);
    transportRef.current?.send({
      type: 'READY',
      senderId: transportRef.current.senderId,
      gameIdx,
    });
  };

  const handleMiniGameProgress = useCallback(
    (text: string) => {
      transportRef.current?.send({
        type: 'MG_PROGRESS',
        senderId: transportRef.current.senderId,
        gameIdx: gameIdxRef.current,
        text,
      });
    },
    [],
  );

  const handleMiniGameComplete = useCallback((result: MiniGameResult) => {
    setMyRes(result);
    transportRef.current?.send({
      type: 'MG_DONE',
      senderId: transportRef.current.senderId,
      gameIdx: gameIdxRef.current,
      result,
    });
  }, []);

  const handleContinueAfterGame = () => {
    const matchOver =
      myTotal >= winThreshold ||
      oppTotal >= winThreshold ||
      gameIdx + 1 >= totalGames;

    if (matchOver) {
      if (myTotal >= oppTotal) playVictoryFanfare(soundEnabled);
      else playGentleMiss(soundEnabled);
      setPhase('MATCH_RESULT');
      return;
    }

    const nextIdx = gameIdx + 1;
    startNextGame(nextIdx);
    transportRef.current?.send({
      type: 'NEXT_GAME',
      senderId: transportRef.current.senderId,
      nextIdx,
    });
  };

  const codeCheck = validateRoomCode(roomCode);
  const normCode = codeCheck.normalized;
  const isCodeMatch = codeCheck.valid && syncStatus === 'connected' && partnerRoomCode === normCode;
  const lastHistory = history[history.length - 1];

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
          <span className="ea-header-title">🏆 Schlag den Star</span>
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
                <span style={{ fontSize: '3rem' }} aria-hidden="true">🏆⭐</span>
                <div>
                  <h1 className="ea-setup-hero-title">Schlag den Star</h1>
                  <p className="ea-setup-hero-sub">
                    Die große TV-Show mit steigenden Punkten (1, 2, 3, …): Wimmelbild, Wissen,
                    Geschick, Reaktion, Gedächtnis, Schätzen, Mathe &amp; mehr!
                  </p>
                </div>
              </div>

              <section className="ea-setup-section" aria-label="Show-Länge">
                <h2 className="ea-setup-label">Show-Länge</h2>
                <div className="ea-qd-ages">
                  {SDS_LENGTH_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`ea-pill-btn${showLength === opt.id ? ' is-selected' : ''}`}
                      onClick={() => setShowLength(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="ea-setup-section" aria-label="Raumcode und Name">
                <h2 className="ea-setup-label">Raumcode &amp; dein Name</h2>
                <div className="ea-wie-setup-row">
                  <div className="ea-wie-field">
                    <label htmlFor="sds-room-code">Raumcode (auf beiden Geräten gleich)</label>
                    <div className="ea-wie-code-input-wrap">
                      <input
                        id="sds-room-code"
                        type="text"
                        className="ea-player-input ea-wie-code-input"
                        value={roomCode}
                        maxLength={8}
                        onChange={(e) => {
                          setStartError(null);
                          setPartnerRoomCode(null);
                          setRoomCode(e.target.value.toUpperCase().slice(0, 8));
                        }}
                        placeholder="z.B. STAR42"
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
                    <label htmlFor="sds-player-name">Dein Name</label>
                    <input
                      id="sds-player-name"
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
                      <strong>{partnerName}</strong> ist bereit für die Show!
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
                  onClick={handleStartShow}
                >
                  {isCodeMatch ? 'Show starten!' : 'Raumcode prüfen & starten'}
                </button>
              </div>
            </div>
          </div>
        )}

        {phase !== 'SETUP' && (
          <div className="ea-sds-layout">
            {/* Show Scoreboard */}
            <div className="ea-sds-scoreboard">
              <div className="ea-p2p-score-chip is-me">
                <span>{playerName.trim() || 'Du'}</span>
                <strong>{myTotal} P.</strong>
              </div>
              <div className="ea-sds-sb-mid">
                <span className="ea-sds-goal">Ziel: {winThreshold} P.</span>
                <div className="ea-sds-pills" aria-label="Spielpunkte">
                  {Array.from({ length: totalGames }, (_, i) => {
                    const h = history.find((item) => item.gameIdx === i);
                    const cls = h
                      ? h.winner === 'me'
                        ? 'is-me'
                        : h.winner === 'opp'
                          ? 'is-opp'
                          : 'is-draw'
                      : i === gameIdx
                        ? 'is-cur'
                        : '';
                    return (
                      <span key={i} className={`ea-sds-pill ${cls}`}>
                        {i + 1}
                      </span>
                    );
                  })}
                </div>
                {(matchball.me || matchball.opp) && phase !== 'MATCH_RESULT' && (
                  <span className="ea-sds-matchball">🔥 MATCHBALL!</span>
                )}
              </div>
              <div className="ea-p2p-score-chip is-opp">
                <span>{partnerName}</span>
                <strong>{oppTotal} P.</strong>
              </div>
            </div>

            {oppToast && (
              <div className="ea-opp-toast" key={`sds-t-${oppToast.seq}`} role="status">
                {oppToast.text}
              </div>
            )}

            {phase === 'GAME_INTRO' && (
              <div className="ea-setup-card ea-sds-card">
                <div className="ea-sds-pts-badge">
                  Spiel {gameIdx + 1} von {totalGames} · {currentPoints}{' '}
                  {currentPoints === 1 ? 'Punkt' : 'Punkte'}
                </div>
                <span style={{ fontSize: '3.6rem' }} aria-hidden="true">
                  {currentMeta.emoji}
                </span>
                <h1 className="ea-setup-hero-title">{currentMeta.title}</h1>
                <span className="ea-sds-cat">{currentMeta.category}</span>
                <p style={{ margin: 0, maxWidth: 460 }}>{currentMeta.rules}</p>
                <div className="ea-sds-ready-row">
                  <span className={`ea-pill-btn${myReady ? ' is-selected' : ''}`}>
                    {myReady ? '✅ Du bereit' : '⏳ Du'}
                  </span>
                  <span className={`ea-pill-btn${oppReady ? ' is-selected' : ''}`}>
                    {oppReady ? `✅ ${partnerName} bereit` : `⏳ ${partnerName}`}
                  </span>
                </div>
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  disabled={myReady}
                  onClick={handleReady}
                >
                  {myReady ? `Warte auf ${partnerName}…` : 'Bereit! Los geht’s 🚀'}
                </button>
              </div>
            )}

            {phase === 'PLAYING' && (
              <div className="ea-setup-card ea-sds-card">
                {myRes ? (
                  <div className="ea-p2p-result" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <span style={{ fontSize: '3rem' }} aria-hidden="true">🏁</span>
                    <h2 className="ea-qd-heading">Fertig! {myRes.summary}</h2>
                    <p>⏳ Warte auf {partnerName}…</p>
                  </div>
                ) : (
                  <SdsMiniGames
                    key={`mg-${gameIdx}-${matchSeed}`}
                    gameId={currentGameId}
                    seed={`${matchSeed}-g${gameIdx}`}
                    soundEnabled={soundEnabled}
                    paused={partnerDisconnect !== null}
                    onProgress={handleMiniGameProgress}
                    onComplete={handleMiniGameComplete}
                  />
                )}
              </div>
            )}

            {phase === 'GAME_RESULT' && lastHistory && (
              <div className="ea-setup-card ea-sds-card">
                <span style={{ fontSize: '3.2rem' }} aria-hidden="true">
                  {lastHistory.winner === 'me'
                    ? '🏆'
                    : lastHistory.winner === 'opp'
                      ? '💪'
                      : '🤝'}
                </span>
                <h2 className="ea-qd-heading">
                  {lastHistory.winner === 'me'
                    ? `Du gewinnst Spiel ${gameIdx + 1}! (+${lastHistory.points} P.)`
                    : lastHistory.winner === 'opp'
                      ? `${partnerName} gewinnt Spiel ${gameIdx + 1}! (+${lastHistory.points} P.)`
                      : `Unentschieden in Spiel ${gameIdx + 1}!`}
                </h2>
                <div className="ea-wb-compare" style={{ width: '100%' }}>
                  <div className="ea-wb-col">
                    <h3>{playerName.trim() || 'Du'}</h3>
                    <p style={{ margin: 0 }}>{lastHistory.mySummary}</p>
                  </div>
                  <div className="ea-wb-col">
                    <h3>{partnerName}</h3>
                    <p style={{ margin: 0 }}>{lastHistory.oppSummary}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={handleContinueAfterGame}
                >
                  {myTotal >= winThreshold || oppTotal >= winThreshold || gameIdx + 1 >= totalGames
                    ? 'Zur Siegerehrung 🏆'
                    : `Weiter zu Spiel ${gameIdx + 2} (${gameIdx + 2} P.) →`}
                </button>
              </div>
            )}

            {phase === 'MATCH_RESULT' && (
              <div className="ea-setup-card ea-sds-card">
                <span style={{ fontSize: '4rem' }} aria-hidden="true">
                  {myTotal > oppTotal ? '👑' : myTotal < oppTotal ? '🥈' : '🤝'}
                </span>
                <h1 className="ea-victory-title">
                  {myTotal > oppTotal
                    ? `${playerName.trim() || 'Du'} gewinnt die Show!`
                    : myTotal < oppTotal
                      ? `${partnerName} gewinnt die Show!`
                      : 'Unentschieden!'}
                </h1>
                <p className="ea-victory-subtitle">
                  Endstand: <strong>{myTotal}</strong> : <strong>{oppTotal}</strong>
                </p>
                <div className="ea-sds-summary">
                  {history.map((h) => (
                    <div key={h.gameIdx} className="ea-sds-sum-row">
                      <span>
                        {h.gameIdx + 1}. {MINI_GAME_META[h.gameId].emoji}{' '}
                        {MINI_GAME_META[h.gameId].title} ({h.points} P.)
                      </span>
                      <strong>
                        {h.winner === 'me'
                          ? `✅ ${playerName.trim() || 'Du'}`
                          : h.winner === 'opp'
                            ? `🎯 ${partnerName}`
                            : '🤝 Remis'}
                      </strong>
                    </div>
                  ))}
                </div>
                <div className="ea-victory-actions">
                  <button
                    type="button"
                    className="ea-btn ea-btn-primary"
                    onClick={() => {
                      const seed = `${normCode}-${Date.now().toString(36)}`;
                      beginShow(seed, showLength);
                      transportRef.current?.send({
                        type: 'REMATCH',
                        senderId: transportRef.current.senderId,
                        seed,
                        length: showLength,
                      });
                    }}
                  >
                    Neue Show (Revanche)!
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
            )}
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
