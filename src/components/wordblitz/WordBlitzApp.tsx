import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateRoomCode, validateRoomCode } from '../../data/werIstEs';
import {
  generateWordGrid,
  isAdjacent,
  isValidGermanWord,
  isValidPath,
  loadGermanDictionary,
  pathToWord,
  scoreWordPath,
  type GridCoord,
} from '../../engine/wordblitz';
import {
  playCardFlip,
  playGentleMiss,
  playSuccessFanfare,
  playTimerEnd,
  playTimerTick,
  playVictoryFanfare,
} from '../../utils/audio';
import {
  createRoomTransport,
  type PartnerDisconnectReason,
  type RoomSyncStatus,
  type RoomTransport,
} from '../../utils/roomTransport';
import { PartnerDisconnectOverlay } from '../PartnerDisconnectOverlay';

const TOTAL_ROUNDS = 3;
const ROUND_SECONDS = 60;

interface WordEntry {
  word: string;
  points: number;
}

type WordBlitzMessage =
  | { type: 'HELLO'; senderId: string; name: string; roomCode: string }
  | { type: 'START_MATCH'; senderId: string; seed: string; roundSeconds: number }
  | {
      type: 'SYNC_STATE';
      senderId: string;
      matchSeed: string;
      round: number;
      secondsLeft: number;
      phase: 'PLAYING' | 'ROUND_SUMMARY' | 'RESULT';
      hostWords: WordEntry[];
      hostTotal: number;
      guestWords: WordEntry[];
      guestTotal: number;
      hostDoneRound: number;
    }
  | { type: 'WORD_FOUND'; senderId: string; round: number; word: string; points: number }
  | { type: 'ROUND_DONE'; senderId: string; round: number; entries: WordEntry[]; totalPoints: number }
  | { type: 'NEXT_ROUND'; senderId: string; round: number };

type WordBlitzPhase = 'SETUP' | 'PLAYING' | 'ROUND_SUMMARY' | 'RESULT';

export interface WordBlitzAppProps {
  onBackToLauncher: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function WordBlitzApp({
  onBackToLauncher,
  darkMode = false,
  onToggleDarkMode,
}: WordBlitzAppProps) {
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [playerName, setPlayerName] = useState<string>('Spieler 1');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [phase, setPhase] = useState<WordBlitzPhase>('SETUP');

  // Connection state
  const transportRef = useRef<RoomTransport<WordBlitzMessage> | null>(null);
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
  const [round, setRound] = useState<number>(1);
  const [secondsLeft, setSecondsLeft] = useState<number>(ROUND_SECONDS);
  const [path, setPath] = useState<GridCoord[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);

  const [myWords, setMyWords] = useState<WordEntry[]>([]);
  const [oppWords, setOppWords] = useState<WordEntry[]>([]);
  const [oppRoundScore, setOppRoundScore] = useState<number>(0);
  const [oppDoneRound, setOppDoneRound] = useState<number>(0);
  const [myTotal, setMyTotal] = useState<number>(0);
  const [oppTotal, setOppTotal] = useState<number>(0);
  const [dict, setDict] = useState<Set<string> | null>(null);
  const [dictError, setDictError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    loadGermanDictionary()
      .then((loaded) => {
        if (active) {
          setDict(loaded);
          setDictError(false);
        }
      })
      .catch(() => {
        if (active) setDictError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const [oppEvent, setOppEvent] = useState<{ text: string; seq: number } | null>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const partnerNameRef = useRef(partnerName);
  partnerNameRef.current = partnerName;
  const roundRef = useRef(round);
  roundRef.current = round;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;
  const myWordsRef = useRef(myWords);
  myWordsRef.current = myWords;
  const oppWordsRef = useRef(oppWords);
  oppWordsRef.current = oppWords;
  const myTotalRef = useRef(myTotal);
  myTotalRef.current = myTotal;
  const oppTotalRef = useRef(oppTotal);
  oppTotalRef.current = oppTotal;
  const myDoneSentForRoundRef = useRef<number>(0);

  const grid = useMemo(() => generateWordGrid(matchSeed, round), [matchSeed, round]);
  const myRoundScore = useMemo(() => myWords.reduce((s, w) => s + w.points, 0), [myWords]);
  const currentWord = useMemo(() => pathToWord(grid, path), [grid, path]);
  const currentPreview = useMemo(
    () => (path.length >= 2 ? scoreWordPath(grid, path) : null),
    [grid, path],
  );

  const closeConnection = useCallback(() => {
    if (transportRef.current) {
      transportRef.current.close();
      transportRef.current = null;
    }
    setSyncStatus('disconnected');
    setPartnerRoomCode(null);
  }, []);

  const beginRound = useCallback((seed: string, roundNum: number) => {
    setMatchSeed(seed);
    setRound(roundNum);
    setSecondsLeft(ROUND_SECONDS);
    setPath([]);
    setMyWords([]);
    setOppWords([]);
    setOppRoundScore(0);
    setFeedback(null);
    setPartnerDisconnect(null);
    myDoneSentForRoundRef.current = 0;
    setPhase('PLAYING');
    playCardFlip(soundRef.current);
  }, []);

  const beginRoundRef = useRef(beginRound);
  beginRoundRef.current = beginRound;

  const beginMatch = useCallback(
    (seed: string) => {
      setMyTotal(0);
      setOppTotal(0);
      setOppDoneRound(0);
      beginRound(seed, 1);
    },
    [beginRound],
  );

  const beginMatchRef = useRef(beginMatch);
  beginMatchRef.current = beginMatch;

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
      const transport = createRoomTransport<WordBlitzMessage>(
        `fantasie-spielewelt-wortblitz-${norm}`,
        'wb',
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
            setPartnerDisconnect(null);
            if (phaseRef.current !== 'SETUP') {
              transport.send({
                type: 'SYNC_STATE',
                senderId: transport.senderId,
                matchSeed: matchSeedRef.current,
                round: roundRef.current,
                secondsLeft: secondsLeftRef.current,
                phase: phaseRef.current,
                hostWords: myWordsRef.current,
                hostTotal: myTotalRef.current,
                guestWords: oppWordsRef.current,
                guestTotal: oppTotalRef.current,
                hostDoneRound: myDoneSentForRoundRef.current,
              });
            }
          } else if (msg.type === 'START_MATCH') {
            beginMatchRef.current(msg.seed);
          } else if (msg.type === 'SYNC_STATE') {
            setMatchSeed(msg.matchSeed);
            setRound(msg.round);
            setSecondsLeft(msg.secondsLeft);
            setMyWords(msg.guestWords);
            setMyTotal(msg.guestTotal);
            setOppWords(msg.hostWords);
            setOppRoundScore(msg.hostWords.reduce((s, w) => s + w.points, 0));
            setOppTotal(msg.hostTotal);
            setOppDoneRound(msg.hostDoneRound);
            setPath([]);
            setPartnerDisconnect(null);
            setPhase(msg.phase);
          } else if (msg.type === 'WORD_FOUND') {
            if (msg.round === roundRef.current) {
              setOppWords((prev) =>
                prev.some((w) => w.word === msg.word)
                  ? prev
                  : [...prev, { word: msg.word, points: msg.points }],
              );
              setOppRoundScore((prev) => prev + msg.points);
              setOppEvent((prev) => ({
                text: `⚡ ${partnerNameRef.current} fand ein Wort (+${msg.points} P.)!`,
                seq: (prev?.seq ?? 0) + 1,
              }));
            }
          } else if (msg.type === 'ROUND_DONE') {
            if (msg.round === roundRef.current) {
              setOppWords(msg.entries);
              setOppRoundScore(msg.totalPoints);
              setOppDoneRound(msg.round);
            }
          } else if (msg.type === 'NEXT_ROUND') {
            beginRoundRef.current(matchSeedRef.current, msg.round);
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
    };
  }, [roomCode, reconnectNonce, closeConnection]);

  const matchSeedRef = useRef(matchSeed);
  matchSeedRef.current = matchSeed;

  // Update partner on name change
  useEffect(() => {
    transportRef.current?.triggerHello();
  }, [playerName]);

  // Round countdown timer (paused while partner is disconnected)
  useEffect(() => {
    if (phase !== 'PLAYING' || partnerDisconnect !== null) return;
    if (secondsLeft <= 0) {
      playTimerEnd(soundRef.current);
      const totalPts = myWordsRef.current.reduce((s, w) => s + w.points, 0);
      if (myDoneSentForRoundRef.current !== round) {
        myDoneSentForRoundRef.current = round;
        setMyTotal((prev) => prev + totalPts);
        transportRef.current?.send({
          type: 'ROUND_DONE',
          senderId: transportRef.current.senderId,
          round,
          entries: myWordsRef.current,
          totalPoints: totalPts,
        });
      }
      setPhase('ROUND_SUMMARY');
      return;
    }

    const id = window.setTimeout(() => {
      if (secondsLeft <= 6 && secondsLeft > 1) {
        playTimerTick(soundRef.current);
      }
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [phase, secondsLeft, round, partnerDisconnect]);

  // Update opponent total when opponent finishes a round
  const prevOppDoneRef = useRef(0);
  useEffect(() => {
    if (oppDoneRound > prevOppDoneRef.current && oppDoneRound === round) {
      prevOppDoneRef.current = oppDoneRound;
      setOppTotal((prev) => prev + oppRoundScore);
    }
    if (phase === 'SETUP') {
      prevOppDoneRef.current = 0;
    }
  }, [oppDoneRound, oppRoundScore, round, phase]);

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
    beginMatch(seed);
    transportRef.current?.send({
      type: 'START_MATCH',
      senderId: transportRef.current.senderId,
      seed,
      roundSeconds: ROUND_SECONDS,
    });
  };

  const handleTileClick = (r: number, c: number) => {
    if (phase !== 'PLAYING') return;
    setFeedback(null);
    const idx = path.findIndex((p) => p.r === r && p.c === c);

    // Tapping the last tile undoes it
    if (idx === path.length - 1 && idx >= 0) {
      setPath((prev) => prev.slice(0, -1));
      playCardFlip(soundEnabled);
      return;
    }

    // Ignore already used earlier tiles
    if (idx >= 0) return;

    const last = path[path.length - 1];
    if (!last || isAdjacent(last, { r, c })) {
      setPath((prev) => [...prev, { r, c }]);
      playCardFlip(soundEnabled);
    } else {
      // Non-adjacent tap starts a fresh chain on that tile
      setPath([{ r, c }]);
      playCardFlip(soundEnabled);
    }
  };

  const handleSubmitWord = () => {
    if (phase !== 'PLAYING') return;
    if (!isValidPath(path)) {
      setFeedback({ text: 'Mindestens 2 benachbarte Buchstaben wählen!', kind: 'err' });
      playGentleMiss(soundEnabled);
      return;
    }
    const scored = scoreWordPath(grid, path);
    if (!dict) {
      setFeedback({
        text: dictError
          ? '⚠️ Wörterbuch konnte nicht geladen werden. Bitte Seite neu laden.'
          : '⏳ Deutsches Wörterbuch wird noch geladen…',
        kind: 'err',
      });
      return;
    }
    if (!isValidGermanWord(scored.word, dict)) {
      setFeedback({ text: `❌ „${scored.word}“ ist kein gültiges deutsches Wort.`, kind: 'err' });
      playGentleMiss(soundEnabled);
      setPath([]);
      return;
    }
    if (myWords.some((w) => w.word === scored.word)) {
      setFeedback({ text: `„${scored.word}“ hast du schon gefunden!`, kind: 'err' });
      playGentleMiss(soundEnabled);
      setPath([]);
      return;
    }

    const entry: WordEntry = { word: scored.word, points: scored.points };
    setMyWords((prev) => [entry, ...prev]);
    setPath([]);
    playSuccessFanfare(soundEnabled);
    const bonusNote = scored.lengthBonus > 0 ? ` (+${scored.lengthBonus} Längenbonus)` : '';
    setFeedback({ text: `✅ ${scored.word} = +${scored.points} Punkte${bonusNote}`, kind: 'ok' });
    transportRef.current?.send({
      type: 'WORD_FOUND',
      senderId: transportRef.current.senderId,
      round,
      word: entry.word,
      points: entry.points,
    });
  };

  const handleNextOrFinish = () => {
    if (round >= TOTAL_ROUNDS) {
      playVictoryFanfare(soundEnabled);
      setPhase('RESULT');
      return;
    }
    const nextR = round + 1;
    beginRound(matchSeed, nextR);
    transportRef.current?.send({
      type: 'NEXT_ROUND',
      senderId: transportRef.current.senderId,
      round: nextR,
    });
  };

  const codeCheck = validateRoomCode(roomCode);
  const normCode = codeCheck.normalized;
  const isCodeMatch = codeCheck.valid && syncStatus === 'connected' && partnerRoomCode === normCode;
  const oppWordSet = useMemo(() => new Set(oppWords.map((w) => w.word)), [oppWords]);
  const myWordSet = useMemo(() => new Set(myWords.map((w) => w.word)), [myWords]);
  const finalMyTotal = myTotal;
  const finalOppTotal = oppTotal;

  return (
    <div className="ea-app ea-p2p-app">
      <header className="ea-header">
        <div className="ea-header-brand">
          <button
            type="button"
            className="ea-header-btn ea-header-home"
            onClick={() => {
              closeConnection();
              onBackToLauncher();
            }}
          >
            ← Spielewelt
          </button>
          <span className="ea-header-title">🔤 Wortblitz</span>
        </div>
        <div className="ea-header-actions">
          <button
            type="button"
            className="ea-header-btn"
            onClick={() => setSoundEnabled((s) => !s)}
          >
            {soundEnabled ? '🔊 Ton' : '🔇 Ton'}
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
                <span style={{ fontSize: '3rem' }} aria-hidden="true">🔤⚡</span>
                <div>
                  <h1 className="ea-setup-hero-title">Wortblitz / Scrabble GO</h1>
                  <p className="ea-setup-hero-sub">
                    3 Runden à {ROUND_SECONDS} Sekunden: Verbindet benachbarte Buchstaben zu
                    möglichst langen deutschen Wörtern!
                  </p>
                </div>
              </div>

              <section className="ea-setup-section" aria-label="Raumcode und Name">
                <h2 className="ea-setup-label">Raumcode &amp; dein Name</h2>
                <div className="ea-wie-setup-row">
                  <div className="ea-wie-field">
                    <label htmlFor="wb-room-code">Raumcode (auf beiden Geräten gleich)</label>
                    <div className="ea-wie-code-input-wrap">
                      <input
                        id="wb-room-code"
                        type="text"
                        className="ea-player-input ea-wie-code-input"
                        value={roomCode}
                        maxLength={8}
                        onChange={(e) => {
                          setStartError(null);
                          setPartnerRoomCode(null);
                          setRoomCode(e.target.value.toUpperCase().slice(0, 8));
                        }}
                        placeholder="z.B. WORT42"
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
                    <label htmlFor="wb-player-name">Dein Name</label>
                    <input
                      id="wb-player-name"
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
                      <strong>{partnerName}</strong> ist im Raum!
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
                <p className="ea-wb-empty" style={{ marginTop: 8 }}>
                  {dict
                    ? `📖 Deutsches Wörterbuch aktiv (${dict.size.toLocaleString('de-DE')} Wörter)`
                    : dictError
                      ? '⚠️ Wörterbuch konnte nicht geladen werden – bitte Seite neu laden.'
                      : '⏳ Deutsches Wörterbuch wird geladen…'}
                </p>
                {startError && <p className="ea-setup-warning" role="alert">{startError}</p>}
              </section>

              <div className="ea-setup-submit">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={handleStartMatch}
                >
                  {isCodeMatch
                    ? `Wortblitz mit ${partnerName} starten!`
                    : 'Raumcode prüfen & starten'}
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'PLAYING' && (
          <div className="ea-wb-layout">
            <div className="ea-p2p-topbar">
              <div className="ea-p2p-score-chip is-me">
                <span>{playerName.trim() || 'Du'}</span>
                <strong>{myTotal + myRoundScore} P.</strong>
              </div>
              <div className={`ea-wb-timer${secondsLeft <= 10 ? ' is-urgent' : ''}`}>
                <span>Runde {round}/{TOTAL_ROUNDS}</span>
                <strong>⏱ {secondsLeft}s</strong>
              </div>
              <div
                key={`opp-${oppEvent?.seq ?? 0}`}
                className={`ea-p2p-score-chip is-opp${oppEvent ? ' is-pulse' : ''}`}
              >
                <span>{partnerName}</span>
                <strong>{oppTotal + oppRoundScore} P. · {oppWords.length} W.</strong>
              </div>
            </div>

            {oppEvent && (
              <div className="ea-opp-toast" key={`toast-${oppEvent.seq}`} role="status">
                {oppEvent.text}
              </div>
            )}

            <div className="ea-wb-wordbar">
              <div className="ea-wb-current-word">
                {currentWord || <span className="ea-wb-placeholder">Tippe Buchstaben an…</span>}
              </div>
              {currentPreview && (
                <span className="ea-wb-preview-pts">+{currentPreview.points} P.</span>
              )}
            </div>

            {feedback && (
              <div className={`ea-wb-feedback is-${feedback.kind}`} role="status">
                {feedback.text}
              </div>
            )}

            <div className="ea-wb-grid" role="grid" aria-label="Buchstabenfeld 4x4">
              {grid.flat().map((cell) => {
                const pathIdx = path.findIndex((p) => p.r === cell.r && p.c === cell.c);
                const selected = pathIdx >= 0;
                const isLast = selected && pathIdx === path.length - 1;
                return (
                  <button
                    key={`${cell.r}-${cell.c}`}
                    type="button"
                    className={`ea-wb-tile${selected ? ' is-selected' : ''}${isLast ? ' is-last' : ''}${cell.bonus !== 'none' ? ` has-bonus is-${cell.bonus.toLowerCase()}` : ''}`}
                    onClick={() => handleTileClick(cell.r, cell.c)}
                    aria-pressed={selected}
                  >
                    {cell.bonus !== 'none' && <span className="ea-wb-bonus">{cell.bonus}</span>}
                    <span className="ea-wb-letter">{cell.letter}</span>
                    <span className="ea-wb-pts">{cell.points}</span>
                    {selected && <span className="ea-wb-order">{pathIdx + 1}</span>}
                  </button>
                );
              })}
            </div>

            <div className="ea-wb-actions">
              <button
                type="button"
                className="ea-btn ea-btn-mint"
                onClick={() => {
                  setPath([]);
                  setFeedback(null);
                }}
              >
                Leeren
              </button>
              <button
                type="button"
                className="ea-btn ea-btn-primary"
                onClick={handleSubmitWord}
                disabled={path.length < 2 || !dict}
              >
                {dict ? 'Wort prüfen ✓' : 'Wörterbuch lädt…'}
              </button>
            </div>

            <div className="ea-wb-found">
              <h3>Deine Wörter dieser Runde ({myWords.length})</h3>
              {myWords.length === 0 ? (
                <p className="ea-wb-empty">Noch kein Wort gefunden – leg los!</p>
              ) : (
                <div className="ea-wb-wordchips">
                  {myWords.map((w) => (
                    <span key={w.word} className="ea-wb-wordchip">
                      {w.word} <strong>+{w.points}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {phase === 'ROUND_SUMMARY' && (
          <div className="ea-setup-wrapper">
            <div className="ea-setup-card ea-wb-summary">
              <h1 className="ea-setup-hero-title">Runde {round} von {TOTAL_ROUNDS} beendet!</h1>
              <div className="ea-wb-compare">
                <div className="ea-wb-col">
                  <h3>{playerName.trim() || 'Du'}: {myRoundScore} P.</h3>
                  <div className="ea-wb-wordchips">
                    {myWords.length === 0 && <p className="ea-wb-empty">Keine Wörter</p>}
                    {myWords.map((w) => (
                      <span
                        key={w.word}
                        className={`ea-wb-wordchip${oppWordSet.has(w.word) ? ' is-shared' : ''}`}
                      >
                        {w.word} <strong>+{w.points}</strong>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="ea-wb-col">
                  <h3>{partnerName}: {oppRoundScore} P.</h3>
                  {oppDoneRound < round && (
                    <p className="ea-wb-empty">⏳ Warte auf Endstand…</p>
                  )}
                  <div className="ea-wb-wordchips">
                    {oppWords.map((w) => (
                      <span
                        key={w.word}
                        className={`ea-wb-wordchip${myWordSet.has(w.word) ? ' is-shared' : ''}`}
                      >
                        {w.word} <strong>+{w.points}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <p className="ea-wb-totals">
                Gesamtstand: <strong>{finalMyTotal}</strong> : <strong>{finalOppTotal}</strong>
              </p>
              <div className="ea-setup-submit">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={handleNextOrFinish}
                >
                  {round < TOTAL_ROUNDS ? `Weiter zu Runde ${round + 1} →` : 'Endergebnis zeigen 🏆'}
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'RESULT' && (
          <div className="ea-setup-wrapper">
            <div className="ea-setup-card ea-p2p-result">
              <span style={{ fontSize: '4rem' }} aria-hidden="true">
                {finalMyTotal > finalOppTotal ? '🏆' : finalMyTotal < finalOppTotal ? '🎯' : '🤝'}
              </span>
              <h1 className="ea-victory-title">
                {finalMyTotal > finalOppTotal
                  ? `${playerName.trim() || 'Du'} gewinnt!`
                  : finalMyTotal < finalOppTotal
                    ? `${partnerName} gewinnt!`
                    : 'Unentschieden!'}
              </h1>
              <p className="ea-victory-subtitle">
                Endstand nach {TOTAL_ROUNDS} Runden: <strong>{finalMyTotal}</strong> :{' '}
                <strong>{finalOppTotal}</strong>
              </p>
              <div className="ea-victory-actions">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={handleStartMatch}
                >
                  Nochmal spielen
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
            closeConnection();
            onBackToLauncher();
          }}
        />
      )}
    </div>
  );
}
