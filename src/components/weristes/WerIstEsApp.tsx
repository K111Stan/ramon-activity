import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FIGURE_META_MAP, type FigureMeta } from '../../data/figures';
import {
  buildBoardFromRoomCode,
  doesFigureHaveTrait,
  generateRoomCode,
  normalizeRoomCode,
  validateRoomCode,
  WER_IST_ES_QUESTIONS,
  type YesNoQuestion,
} from '../../data/werIstEs';
import type { FigureType } from '../../types/game';
import {
  playCardFlip,
  playGentleMiss,
  playSuccessFanfare,
  playVictoryFanfare,
  speakGerman,
  stopSpeech,
} from '../../utils/audio';
import {
  connectToRoom,
  type RoomConnection,
  type RoomMessage,
  type RoomSyncStatus,
} from '../../utils/roomSync';
import { FigureAvatar } from '../GameFigures';

export type PlayLinkMode = 'local' | 'remote';
type WerIstEsPhase = 'SETUP' | 'PLAYING' | 'RESULT';

export interface WerIstEsAppProps {
  onBackToLauncher: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function WerIstEsApp({ onBackToLauncher, darkMode = false, onToggleDarkMode }: WerIstEsAppProps) {
  const [linkMode, setLinkMode] = useState<PlayLinkMode>('remote');
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [playerName, setPlayerName] = useState<string>('Spieler 1');
  const [phase, setPhase] = useState<WerIstEsPhase>('SETUP');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const [boardSeed, setBoardSeed] = useState<string>(roomCode);
  const boardFigures = useMemo<FigureMeta[]>(
    () => buildBoardFromRoomCode(boardSeed),
    [boardSeed],
  );

  const [secretFigure, setSecretFigure] = useState<FigureType>('unicorn');
  const [secretHidden, setSecretHidden] = useState(false);
  const [flippedIds, setFlippedIds] = useState<Set<FigureType>>(() => new Set());
  const [guessMode, setGuessMode] = useState(false);
  const [pendingLocalGuess, setPendingLocalGuess] = useState<FigureType | null>(null);

  const connRef = useRef<RoomConnection | null>(null);
  const secretRef = useRef<FigureType>(secretFigure);
  secretRef.current = secretFigure;
  const phaseRef = useRef<WerIstEsPhase>(phase);
  phaseRef.current = phase;
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const voiceRef = useRef(voiceEnabled);
  voiceRef.current = voiceEnabled;
  const partnerNameRef = useRef('Mitspieler');

  const [syncStatus, setSyncStatus] = useState<RoomSyncStatus>('disconnected');
  const [partnerName, setPartnerName] = useState<string>('Mitspieler');
  const [partnerRoomCode, setPartnerRoomCode] = useState<string | null>(null);
  const [partnerOpenCount, setPartnerOpenCount] = useState<number>(24);
  const [lastExchange, setLastExchange] = useState<string | null>(null);
  const [waitingReply, setWaitingReply] = useState(false);
  const [reconnectNonce, setReconnectNonce] = useState(0);
  const [startError, setStartError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<{
    won: boolean;
    message: string;
    partnerFigure?: FigureType;
  } | null>(null);

  const openCount = Math.max(0, boardFigures.length - flippedIds.size);

  const closeConnection = useCallback(() => {
    if (connRef.current) {
      connRef.current.close();
      connRef.current = null;
    }
    setSyncStatus('disconnected');
    setPartnerRoomCode(null);
  }, []);

  const pickRandomSecret = useCallback((figures: FigureMeta[]): FigureType => {
    const chosen = figures[Math.floor(Math.random() * figures.length)];
    return chosen?.id ?? 'elephant';
  }, []);

  const beginPlayingLocally = useCallback(
    (seedCode: string, mode: PlayLinkMode) => {
      const norm = normalizeRoomCode(seedCode) || 'BAER42';
      const nextBoard = buildBoardFromRoomCode(norm);
      const nextSecret = pickRandomSecret(nextBoard);
      setRoomCode(norm);
      setBoardSeed(norm);
      setSecretFigure(nextSecret);
      setSecretHidden(mode === 'local');
      setFlippedIds(new Set());
      setGuessMode(false);
      setOutcome(null);
      setLastExchange(null);
      setWaitingReply(false);
      setPartnerOpenCount(24);
      setPhase('PLAYING');
      playCardFlip(soundRef.current);
      if (mode === 'remote') {
        connRef.current?.updatePresence(playerName.trim() || 'Spieler', true, 24);
      }
    },
    [pickRandomSecret, playerName],
  );

  const beginPlayingRef = useRef(beginPlayingLocally);
  beginPlayingRef.current = beginPlayingLocally;

  // Live lobby + game room connection whenever remote mode is active and code >= 3 chars
  useEffect(() => {
    if (linkMode !== 'remote') {
      closeConnection();
      return;
    }
    const check = validateRoomCode(roomCode);
    const norm = check.normalized;
    setPartnerRoomCode(null);
    if (!check.valid) {
      closeConnection();
      return;
    }
    setSyncStatus('connecting');

    const timer = window.setTimeout(() => {
      closeConnection();
      const conn = connectToRoom(
        norm,
        playerName.trim() || 'Spieler',
        (st) => {
          setSyncStatus(st);
          if (st !== 'connected') {
            setPartnerRoomCode(null);
          }
        },
        (msg: RoomMessage) => {
          if (msg.type === 'HELLO') {
            const pName = msg.name || 'Mitspieler';
            partnerNameRef.current = pName;
            setPartnerName(pName);
            setPartnerRoomCode(msg.roomCode);
            setPartnerOpenCount(msg.openCount);
          } else if (msg.type === 'START_ROUND') {
            if (phaseRef.current !== 'PLAYING') {
              beginPlayingRef.current(msg.roomCode, 'remote');
            }
          } else if (msg.type === 'OPEN_COUNT') {
            setPartnerOpenCount(msg.openCount);
          } else if (msg.type === 'ASK') {
            const ans = doesFigureHaveTrait(secretRef.current, msg.trait);
            conn.send({
              type: 'ANSWER',
              senderId: conn.senderId,
              questionLabel: msg.questionLabel,
              answer: ans,
            });
            setLastExchange(
              `${partnerNameRef.current} fragte: „${msg.questionLabel}“ → ${ans ? 'JA ✓' : 'NEIN ✕'}`,
            );
          } else if (msg.type === 'ANSWER') {
            setWaitingReply(false);
            const ansText = msg.answer ? 'JA ✓' : 'NEIN ✕';
            setLastExchange(`Antwort auf „${msg.questionLabel}“: ${ansText}`);
            if (msg.answer) playSuccessFanfare(soundRef.current);
            else playGentleMiss(soundRef.current);
            speakGerman(`${msg.questionLabel} ${msg.answer ? 'Ja!' : 'Nein!'}`, voiceRef.current);
          } else if (msg.type === 'GUESS') {
            const correct = msg.figureId === secretRef.current;
            conn.send({
              type: 'GUESS_RESULT',
              senderId: conn.senderId,
              guessedFigureId: msg.figureId,
              correct,
              actualFigureId: secretRef.current,
            });
            const guessedName = FIGURE_META_MAP[msg.figureId]?.name ?? msg.figureId;
            if (correct) {
              playGentleMiss(soundRef.current);
              setOutcome({
                won: false,
                message: `${partnerNameRef.current} hat deine Figur (${guessedName}) erraten!`,
                partnerFigure: msg.figureId,
              });
              setPhase('RESULT');
            } else {
              setLastExchange(`${partnerNameRef.current} hat auf ${guessedName} getippt – daneben!`);
            }
          } else if (msg.type === 'GUESS_RESULT') {
            const actualName = FIGURE_META_MAP[msg.actualFigureId]?.name ?? msg.actualFigureId;
            const guessedName = FIGURE_META_MAP[msg.guessedFigureId]?.name ?? msg.guessedFigureId;
            if (msg.correct) {
              playVictoryFanfare(soundRef.current);
              speakGerman(`Juhu! Gewonnen! Es war ${actualName}!`, voiceRef.current);
              setOutcome({
                won: true,
                message: `✅ Richtig erraten! Die geheime Figur war ${actualName}!`,
                partnerFigure: msg.actualFigureId,
              });
              setPhase('RESULT');
            } else {
              playGentleMiss(soundRef.current);
              speakGerman(`Leider falsch! Es ist nicht ${guessedName}.`, voiceRef.current);
              setGuessMode(false);
              setFlippedIds((prev) => {
                const next = new Set(prev);
                next.add(msg.guessedFigureId);
                return next;
              });
              setLastExchange(
                `❌ Falsch geraten! Es ist nicht ${guessedName} – Karte wurde zugeklappt.`,
              );
            }
          }
        },
      );
      connRef.current = conn;
    }, 350);

    return () => {
      window.clearTimeout(timer);
      closeConnection();
    };
  }, [linkMode, roomCode, reconnectNonce, closeConnection]);

  useEffect(() => {
    if (linkMode === 'remote' && connRef.current) {
      connRef.current.updatePresence(
        playerName.trim() || 'Spieler',
        phase === 'PLAYING',
        openCount,
      );
    }
  }, [playerName, phase, openCount, linkMode]);

  useEffect(() => {
    return () => {
      closeConnection();
      stopSpeech();
    };
  }, [closeConnection]);

  const handleStartRound = () => {
    const check = validateRoomCode(roomCode);
    if (!check.valid) {
      setStartError(check.error ?? 'Ungültiger Raumcode.');
      return;
    }
    if (linkMode === 'remote' && !(syncStatus === 'connected' && partnerRoomCode === check.normalized)) {
      setStartError(
        `Raumcode ${check.normalized} ist noch nicht mit dem 2. Gerät verbunden. Bitte auf beiden Geräten denselben Code eingeben!`,
      );
      return;
    }
    setStartError(null);
    beginPlayingLocally(check.normalized, linkMode);
    if (linkMode === 'remote') {
      connRef.current?.send({
        type: 'START_ROUND',
        senderId: connRef.current.senderId,
        roomCode: check.normalized,
      });
    }
  };

  const toggleCard = (figId: FigureType) => {
    if (guessMode) {
      if (linkMode === 'remote') {
        connRef.current?.send({
          type: 'GUESS',
          senderId: connRef.current.senderId,
          figureId: figId,
        });
        setLastExchange(`Tipp gesendet: ${FIGURE_META_MAP[figId]?.name}…`);
      } else {
        setPendingLocalGuess(figId);
      }
      return;
    }

    playCardFlip(soundEnabled);
    setFlippedIds((prev) => {
      const next = new Set(prev);
      if (next.has(figId)) next.delete(figId);
      else next.add(figId);
      const nextOpen = Math.max(0, boardFigures.length - next.size);
      if (linkMode === 'remote') {
        connRef.current?.send({
          type: 'OPEN_COUNT',
          senderId: connRef.current.senderId,
          openCount: nextOpen,
        });
      }
      return next;
    });
  };

  const handleAskQuestion = (q: YesNoQuestion) => {
    if (linkMode !== 'remote' || waitingReply) return;
    setWaitingReply(true);
    setLastExchange(`Frage gesendet: „${q.label}“ …`);
    connRef.current?.send({
      type: 'ASK',
      senderId: connRef.current.senderId,
      questionLabel: q.label,
      trait: q.trait,
    });
  };

  const secretMeta = FIGURE_META_MAP[secretFigure];
  const codeCheck = validateRoomCode(roomCode);
  const normCode = codeCheck.normalized;
  const isCodeMatch = codeCheck.valid && syncStatus === 'connected' && partnerRoomCode === normCode;

  return (
    <div className="ea-app">
      <header className="ea-header">
        <div className="ea-header-brand">
          <button
            type="button"
            className="ea-header-btn"
            onClick={() => {
              closeConnection();
              stopSpeech();
              onBackToLauncher();
            }}
          >
            ← Spiele
          </button>
          <span className="ea-header-title">Wer ist es?</span>
        </div>

        <div className="ea-header-actions">
          {onToggleDarkMode && (
            <button
              type="button"
              className="ea-header-btn"
              aria-pressed={darkMode}
              onClick={onToggleDarkMode}
            >
              {darkMode ? '☀️ Hell' : '🌙 Dunkel'}
            </button>
          )}
          <button
            type="button"
            className="ea-header-btn"
            onClick={() => setSoundEnabled((v) => !v)}
          >
            {soundEnabled ? '🔊 Ton' : '🔇 Aus'}
          </button>
          <button
            type="button"
            className="ea-header-btn"
            onClick={() => {
              stopSpeech();
              setVoiceEnabled((v) => !v);
            }}
          >
            {voiceEnabled ? '💬 Vorlesen' : '💬 Aus'}
          </button>
          {phase !== 'SETUP' && (
            <button
              type="button"
              className="ea-header-btn"
              onClick={() => {
                stopSpeech();
                setPhase('SETUP');
              }}
            >
              Menü
            </button>
          )}
        </div>
      </header>

      <main className="ea-main">
        {phase === 'SETUP' && (
          <div className="ea-setup">
            <div className="ea-setup-card">
              <div className="ea-setup-hero">
                <FigureAvatar figure="karls-poggy" color="mint" size={76} />
                <div>
                  <h1 className="ea-setup-hero-title">Wer ist es? (2 Geräte)</h1>
                  <p className="ea-setup-hero-sub">
                    24 bekannte Figuren (Disney, Pokémon, Minecraft, Dinos, KPop &amp; Karls Bande) –
                    lokal oder entfernt mit Raumcode!
                  </p>
                </div>
              </div>

              <section className="ea-setup-section" aria-label="Verbindungsart">
                <h2 className="ea-setup-label">1. Wie spielt ihr?</h2>
                <div className="ea-setup-modes">
                  <button
                    type="button"
                    className={`ea-mode-card${linkMode === 'remote' ? ' is-selected' : ''}`}
                    aria-pressed={linkMode === 'remote'}
                    onClick={() => setLinkMode('remote')}
                  >
                    <span style={{ fontSize: '2rem' }} aria-hidden="true">🌐</span>
                    <span>
                      <strong className="ea-mode-card-title" style={{ display: 'block' }}>
                        Entfernt (Online)
                      </strong>
                      <span className="ea-mode-card-desc">
                        2 Geräte über Raumcode verbinden · Live-Status vor dem Start
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`ea-mode-card${linkMode === 'local' ? ' is-selected' : ''}`}
                    aria-pressed={linkMode === 'local'}
                    onClick={() => setLinkMode('local')}
                  >
                    <span style={{ fontSize: '2rem' }} aria-hidden="true">🛋️</span>
                    <span>
                      <strong className="ea-mode-card-title" style={{ display: 'block' }}>
                        Lokal (Selbes Zimmer)
                      </strong>
                      <span className="ea-mode-card-desc">
                        Gleicher Raumcode, ohne Internet · Mündlich fragen &amp; umklappen
                      </span>
                    </span>
                  </button>
                </div>
              </section>

              <section className="ea-setup-section" aria-label="Raumcode und Name">
                <h2 className="ea-setup-label">2. Raumcode &amp; dein Name</h2>
                <div className="ea-wie-setup-row">
                  <div className="ea-wie-field">
                    <label htmlFor="wie-room-code">Raumcode (auf beiden Geräten gleich)</label>
                    <div className="ea-wie-code-input-wrap">
                      <input
                        id="wie-room-code"
                        type="text"
                        className="ea-player-input ea-wie-code-input"
                        value={roomCode}
                        maxLength={8}
                        onChange={(e) => { setStartError(null); setPartnerRoomCode(null); setRoomCode(e.target.value.toUpperCase().slice(0, 8)); }}
                        placeholder="z.B. BAER42"
                      />
                      <button
                        type="button"
                        className="ea-pill-btn"
                        onClick={() => { setStartError(null); setPartnerRoomCode(null); setRoomCode(generateRoomCode()); }}
                      >
                        🎲 Neuer Code
                      </button>
                    </div>
                  </div>

                  <div className="ea-wie-field">
                    <label htmlFor="wie-player-name">Dein Name</label>
                    <input
                      id="wie-player-name"
                      type="text"
                      className="ea-player-input"
                      value={playerName}
                      maxLength={18}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="Dein Name"
                    />
                  </div>
                </div>

                {linkMode === 'remote' ? (
                  <div className={`ea-wie-lobby-status is-${!codeCheck.valid ? 'error' : isCodeMatch ? 'connected' : syncStatus}`} role="status">
                    {!codeCheck.valid ? (
                      <span>⚠️ {codeCheck.error}</span>
                    ) : isCodeMatch ? (
                      <span>
                        🟢 <strong>Verbunden!</strong> Raumcode <strong>{normCode}</strong> passt –{' '}
                        <strong>{partnerName}</strong> ist im Raum und bereit!
                      </span>
                    ) : syncStatus === 'waiting' ? (
                      <span>
                        🟡 Raum <strong>{normCode}</strong> ist offen – warte auf das 2. Gerät mit
                        demselben Code…
                      </span>
                    ) : syncStatus === 'error' ? (
                      <span>
                        🔴 Verbindung fehlgeschlagen.{' '}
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
                ) : (
                  <div className={`ea-wie-lobby-status is-${codeCheck.valid ? 'connected' : 'error'}`} role="status">
                    {codeCheck.valid ? (
                      <span>
                        ✅ Raumcode <strong>{normCode}</strong> gültig · Kontrollzeichen:{' '}
                        <strong>{codeCheck.checkIcons}</strong> (muss auf beiden Geräten gleich sein!)
                      </span>
                    ) : (
                      <span>⚠️ {codeCheck.error}</span>
                    )}
                  </div>
                )}
                {startError && <p className="ea-setup-warning" role="alert">{startError}</p>}
              </section>

              <div className="ea-setup-submit">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={handleStartRound}
                >
                  {linkMode === 'remote'
                    ? isCodeMatch
                      ? `Runde mit ${partnerName} starten!`
                      : 'Raumcode prüfen & starten'
                    : `Lokal starten (${codeCheck.checkIcons || 'Code prüfen'})`}
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'PLAYING' && (
          <div className="ea-wie-board-wrap">
            <div className="ea-wie-topbar">
              <button
                type="button"
                className={`ea-wie-secret-card${secretHidden ? ' is-hidden' : ''}`}
                onClick={() => setSecretHidden((v) => !v)}
                title="Tippen zum Verdecken / Zeigen"
              >
                {secretHidden ? (
                  <div className="ea-wie-secret-cover">
                    <span style={{ fontSize: '1.6rem' }}>🙈</span>
                    <span>
                      <strong>Geheimfigur verdeckt</strong>
                      <small>Tippen zum Ansehen</small>
                    </span>
                  </div>
                ) : (
                  <>
                    <FigureAvatar figure={secretFigure} color="blue" size={48} />
                    <span>
                      <small>Deine geheime Figur</small>
                      <strong>{secretMeta?.name}</strong>
                    </span>
                  </>
                )}
              </button>

              <div className="ea-wie-status-pills">
                <span className="ea-wie-pill">
                  Code: <strong>{roomCode}</strong>
                </span>
                <span className="ea-wie-pill">
                  Offen: <strong>{openCount} / 24</strong>
                </span>
                {linkMode === 'remote' && (
                  <span className={`ea-wie-pill ea-wie-pill--${syncStatus}`}>
                    {syncStatus === 'connected'
                      ? `🟢 ${partnerName}: ${partnerOpenCount}/24 offen`
                      : syncStatus === 'waiting'
                        ? '🟡 Warte auf 2. Gerät…'
                        : syncStatus === 'error'
                          ? '🔴 Verbindungsfehler'
                          : '🟡 Verbinde…'}
                  </span>
                )}
              </div>

              <button
                type="button"
                className={`ea-btn ${guessMode ? 'ea-btn-primary' : 'ea-btn-mint'}`}
                onClick={() => setGuessMode((v) => !v)}
              >
                {guessMode ? 'Abbrechen' : '🎯 Lösung raten!'}
              </button>
            </div>

            {guessMode && (
              <div className="ea-wie-banner is-guess">
                Tippe jetzt auf die Figur, die deiner Meinung nach die geheime Figur des anderen ist!
              </div>
            )}

            {lastExchange && !guessMode && <div className="ea-wie-banner">{lastExchange}</div>}

            {linkMode === 'remote' && !guessMode && (
              <div className="ea-wie-questions" aria-label="Schnell-Fragen senden">
                {WER_IST_ES_QUESTIONS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    className="ea-wie-q-btn"
                    disabled={syncStatus !== 'connected' || waitingReply}
                    onClick={() => handleAskQuestion(q)}
                  >
                    <span>{q.emoji}</span>
                    <span>{q.label}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="ea-wie-grid">
              {boardFigures.map((fig) => {
                const isFlipped = flippedIds.has(fig.id);
                return (
                  <button
                    key={fig.id}
                    type="button"
                    className={`ea-wie-card${isFlipped ? ' is-flipped' : ''}${guessMode && !isFlipped ? ' is-guessable' : ''}`}
                    style={{ backgroundColor: isFlipped ? '#E6DFD3' : fig.badgeBg }}
                    aria-pressed={isFlipped}
                    onClick={() => toggleCard(fig.id)}
                  >
                    <span className="ea-wie-card-art">
                      <FigureAvatar figure={fig.id} color="blue" size={54} />
                    </span>
                    <span className="ea-wie-card-name">{fig.name}</span>
                    {isFlipped && <span className="ea-wie-card-x" aria-hidden="true">✕</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {pendingLocalGuess && phase === 'PLAYING' && (
          <div className="tf-overlay tf-overlay--dim" role="dialog" aria-modal="true">
            <div className="tf-panel ea-trivia-modal" style={{ textAlign: 'center' }}>
              <h2 className="tf-heading">🎯 Lösung prüfen!</h2>
              <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
                <FigureAvatar figure={pendingLocalGuess} color="coral" size={92} />
              </div>
              <p className="ea-trivia-modal-sub">
                Du tippst auf <strong>{FIGURE_META_MAP[pendingLocalGuess]?.name}</strong>.
                <br />
                Ist das die geheime Figur deines Mitspielers?
              </p>
              <div className="ea-victory-actions" style={{ justifyContent: 'center' }}>
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={() => {
                    const name = FIGURE_META_MAP[pendingLocalGuess]?.name ?? pendingLocalGuess;
                    playVictoryFanfare(soundEnabled);
                    speakGerman(`Juhu! Richtig erraten! Es war ${name}!`, voiceEnabled);
                    setOutcome({
                      won: true,
                      message: `✅ Richtig erraten! Die geheime Figur war ${name}!`,
                      partnerFigure: pendingLocalGuess,
                    });
                    setPendingLocalGuess(null);
                    setGuessMode(false);
                    setPhase('RESULT');
                  }}
                >
                  ✅ Ja, richtig erraten!
                </button>
                <button
                  type="button"
                  className="ea-btn ea-btn-mint"
                  onClick={() => {
                    const name = FIGURE_META_MAP[pendingLocalGuess]?.name ?? pendingLocalGuess;
                    playGentleMiss(soundEnabled);
                    speakGerman(`Leider falsch! Es war nicht ${name}.`, voiceEnabled);
                    setFlippedIds((prev) => {
                      const next = new Set(prev);
                      next.add(pendingLocalGuess);
                      return next;
                    });
                    setLastExchange(`❌ Nicht ${name} – Karte wurde zugeklappt, frag weiter!`);
                    setPendingLocalGuess(null);
                    setGuessMode(false);
                  }}
                >
                  ❌ Nein, falsch – weiterspielen
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'RESULT' && outcome && (
          <div className="ea-victory-screen">
            <div className="ea-victory-card">
              <div style={{ display: 'flex', justifyContent: 'center', gap: 22, flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'center' }}>
                  <FigureAvatar figure={secretFigure} color="blue" size={84} />
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, marginTop: 4 }}>
                    Deine: {secretMeta?.name}
                  </div>
                </div>
                {outcome.partnerFigure && (
                  <div style={{ textAlign: 'center' }}>
                    <FigureAvatar figure={outcome.partnerFigure} color="coral" size={84} />
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, marginTop: 4 }}>
                      Erraten: {FIGURE_META_MAP[outcome.partnerFigure]?.name}
                    </div>
                  </div>
                )}
              </div>
              <h1 className="ea-victory-title">
                {outcome.won ? '✅ Richtig erraten!' : '🎯 Figur wurde erraten!'}
              </h1>
              <p className="ea-victory-subtitle">{outcome.message}</p>
              <div className="ea-victory-actions">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={() => {
                    const nextCode = linkMode === 'remote' ? roomCode : generateRoomCode();
                    beginPlayingLocally(nextCode, linkMode);
                    if (linkMode === 'remote') {
                      connRef.current?.send({
                        type: 'START_ROUND',
                        senderId: connRef.current.senderId,
                        roomCode: nextCode,
                      });
                    }
                  }}
                >
                  Neue Runde
                </button>
                <button
                  type="button"
                  className="ea-btn ea-btn-mint"
                  onClick={() => setPhase('SETUP')}
                >
                  Zurück zur Lobby
                </button>
                <button
                  type="button"
                  className="ea-btn"
                  onClick={() => {
                    closeConnection();
                    onBackToLauncher();
                  }}
                >
                  Spiele-Auswahl
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
