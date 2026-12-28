import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { generateRoomCode, validateRoomCode } from '../../data/werIstEs';
import {
  applyCheckersMove,
  CHECKERS_SIZE,
  countCheckersPieces,
  createInitialCheckersState,
  getLegalMovesForBoard,
  isDarkSquare,
  type BoardCoord,
  type CheckersColor,
  type CheckersState,
} from '../../engine/checkers';
import {
  playCardFlip,
  playGentleMiss,
  playSuccessFanfare,
  playVictoryFanfare,
} from '../../utils/audio';
import {
  createRoomTransport,
  type PartnerDisconnectReason,
  type RoomSyncStatus,
  type RoomTransport,
} from '../../utils/roomTransport';
import { PartnerDisconnectOverlay } from '../PartnerDisconnectOverlay';
import { oppositeCheckersColor } from '../../engine/checkers';

type CheckersMessage =
  | { type: 'HELLO'; senderId: string; name: string; roomCode: string }
  | { type: 'START_GAME'; senderId: string }
  | {
      type: 'SYNC_STATE';
      senderId: string;
      game: CheckersState;
      yourColor: CheckersColor;
      phase: 'PLAYING' | 'RESULT';
    }
  | { type: 'MOVE'; senderId: string; fromR: number; fromC: number; toR: number; toC: number }
  | { type: 'REMATCH'; senderId: string };

type CheckersPhase = 'SETUP' | 'PLAYING' | 'RESULT';

export interface CheckersAppProps {
  onBackToLauncher: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function CheckersApp({
  onBackToLauncher,
  darkMode = false,
  onToggleDarkMode,
}: CheckersAppProps) {
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [playerName, setPlayerName] = useState<string>('Spieler 1');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [phase, setPhase] = useState<CheckersPhase>('SETUP');

  // Connection state
  const transportRef = useRef<RoomTransport<CheckersMessage> | null>(null);
  const [syncStatus, setSyncStatus] = useState<RoomSyncStatus>('disconnected');
  const [partnerName, setPartnerName] = useState('Mitspieler');
  const [partnerRoomCode, setPartnerRoomCode] = useState<string | null>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [mySenderId, setMySenderId] = useState<string>('');
  const [assignedColor, setAssignedColor] = useState<CheckersColor | null>(null);
  const [partnerDisconnect, setPartnerDisconnect] = useState<{
    reason: PartnerDisconnectReason;
  } | null>(null);
  const [reconnectNonce, setReconnectNonce] = useState(0);
  const [startError, setStartError] = useState<string | null>(null);

  // Game state
  const [game, setGame] = useState<CheckersState>(() => createInitialCheckersState());
  const [selected, setSelected] = useState<BoardCoord | null>(null);
  const [moveSeq, setMoveSeq] = useState(0);
  const [lastActionText, setLastActionText] = useState<string | null>(null);

  const fmtSq = (r: number, c: number) => `${String.fromCharCode(65 + c)}${CHECKERS_SIZE - r}`;

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const partnerNameRef = useRef(partnerName);
  partnerNameRef.current = partnerName;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const gameRef = useRef(game);
  gameRef.current = game;

  const myColor: CheckersColor = useMemo(() => {
    if (assignedColor) return assignedColor;
    if (!mySenderId || !partnerId) return 'white';
    return mySenderId < partnerId ? 'white' : 'red';
  }, [assignedColor, mySenderId, partnerId]);

  const myColorRef = useRef(myColor);
  myColorRef.current = myColor;

  const closeConnection = useCallback(() => {
    if (transportRef.current) {
      transportRef.current.close();
      transportRef.current = null;
    }
    setSyncStatus('disconnected');
    setPartnerRoomCode(null);
    setPartnerId(null);
  }, []);

  const resetGame = useCallback(() => {
    setGame(createInitialCheckersState());
    setSelected(null);
    setMoveSeq(0);
    setLastActionText(null);
    setPartnerDisconnect(null);
    setPhase('PLAYING');
    playCardFlip(soundRef.current);
  }, []);

  const resetGameRef = useRef(resetGame);
  resetGameRef.current = resetGame;

  useEffect(() => {
    const check = validateRoomCode(roomCode);
    const norm = check.normalized;
    setPartnerRoomCode(null);
    setAssignedColor(null);
    setPartnerDisconnect(null);
    if (!check.valid) {
      closeConnection();
      return;
    }
    setSyncStatus('connecting');

    const timer = window.setTimeout(() => {
      closeConnection();
      const transport = createRoomTransport<CheckersMessage>(
        `fantasie-spielewelt-dame-${norm}`,
        'dame',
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
                game: gameRef.current,
                yourColor: oppositeCheckersColor(myColorRef.current),
                phase: phaseRef.current,
              });
            }
          } else if (msg.type === 'START_GAME' || msg.type === 'REMATCH') {
            setAssignedColor(null);
            resetGameRef.current();
          } else if (msg.type === 'SYNC_STATE') {
            setAssignedColor(msg.yourColor);
            setGame(msg.game);
            setSelected(null);
            setPartnerDisconnect(null);
            setPhase(msg.phase);
          } else if (msg.type === 'MOVE') {
            setGame((prev) => {
              const next = applyCheckersMove(prev, msg.fromR, msg.fromC, msg.toR, msg.toC);
              if (!next) return prev;
              const actorColor = oppositeCheckersColor(myColorRef.current);
              const dot = actorColor === 'white' ? '⚪' : '🔴';
              const moveLabel = `${fmtSq(msg.fromR, msg.fromC)} → ${fmtSq(msg.toR, msg.toC)}`;
              setMoveSeq((s) => s + 1);
              setLastActionText(
                next.lastMove?.captured
                  ? `⚔️ ${partnerNameRef.current} schlug deinen Stein (${moveLabel})!`
                  : `${dot} ${partnerNameRef.current} zog ${moveLabel}`,
              );
              if (next.winner) {
                if (next.winner === myColorRef.current) playVictoryFanfare(soundRef.current);
                else playGentleMiss(soundRef.current);
                setPhase('RESULT');
              } else if (next.lastMove?.captured) {
                playGentleMiss(soundRef.current);
              } else {
                playCardFlip(soundRef.current);
              }
              return next;
            });
            setSelected(null);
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
    };
  }, [roomCode, reconnectNonce, closeConnection]);

  useEffect(() => {
    transportRef.current?.triggerHello();
  }, [playerName]);

  const legalMoves = useMemo(
    () => getLegalMovesForBoard(game.board, game.turn, game.forcedPiece),
    [game.board, game.turn, game.forcedPiece],
  );
  const hasMandatoryCapture = useMemo(
    () => legalMoves.some((m) => Boolean(m.captured)),
    [legalMoves],
  );

  const selectedTargets = useMemo(() => {
    if (!selected) return new Map<string, boolean>();
    const map = new Map<string, boolean>();
    for (const m of legalMoves) {
      if (m.fromR === selected.r && m.fromC === selected.c) {
        map.set(`${m.toR},${m.toC}`, Boolean(m.captured));
      }
    }
    return map;
  }, [legalMoves, selected]);

  const isMyTurn = phase === 'PLAYING' && game.turn === myColor && !game.winner;

  const handleStartGame = () => {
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
    resetGame();
    transportRef.current?.send({
      type: 'START_GAME',
      senderId: transportRef.current.senderId,
    });
  };

  const handleSquareClick = (r: number, c: number) => {
    if (!isMyTurn) return;

    // If a target square for currently selected piece was clicked -> execute move
    if (selected && selectedTargets.has(`${r},${c}`)) {
      const next = applyCheckersMove(game, selected.r, selected.c, r, c);
      if (!next) return;
      setGame(next);
      const moveLabel = `${fmtSq(selected.r, selected.c)} → ${fmtSq(r, c)}`;
      setMoveSeq((s) => s + 1);
      setLastActionText(
        next.lastMove?.captured
          ? `⚔️ Du schlugst einen Stein (${moveLabel})!`
          : `Du zogst ${moveLabel}`,
      );
      transportRef.current?.send({
        type: 'MOVE',
        senderId: transportRef.current.senderId,
        fromR: selected.r,
        fromC: selected.c,
        toR: r,
        toC: c,
      });

      if (next.winner) {
        playVictoryFanfare(soundEnabled);
        setSelected(null);
        setPhase('RESULT');
      } else if (next.forcedPiece) {
        playSuccessFanfare(soundEnabled);
        setSelected(next.forcedPiece);
      } else if (next.lastMove?.captured) {
        playSuccessFanfare(soundEnabled);
        setSelected(null);
      } else {
        playCardFlip(soundEnabled);
        setSelected(null);
      }
      return;
    }

    // Select own piece that has at least one legal move
    const piece = game.board[r][c];
    if (piece && piece.color === myColor) {
      const hasMove = legalMoves.some((m) => m.fromR === r && m.fromC === c);
      if (hasMove) {
        setSelected({ r, c });
        playCardFlip(soundEnabled);
      }
    } else if (!game.forcedPiece) {
      setSelected(null);
    }
  };

  const codeCheck = validateRoomCode(roomCode);
  const normCode = codeCheck.normalized;
  const isCodeMatch = codeCheck.valid && syncStatus === 'connected' && partnerRoomCode === normCode;

  // Always show player's own color at the bottom
  const rowIndices = useMemo(
    () =>
      myColor === 'white'
        ? Array.from({ length: CHECKERS_SIZE }, (_, i) => i)
        : Array.from({ length: CHECKERS_SIZE }, (_, i) => CHECKERS_SIZE - 1 - i),
    [myColor],
  );
  const colIndices = useMemo(
    () =>
      myColor === 'white'
        ? Array.from({ length: CHECKERS_SIZE }, (_, i) => i)
        : Array.from({ length: CHECKERS_SIZE }, (_, i) => CHECKERS_SIZE - 1 - i),
    [myColor],
  );

  const whiteLeft = countCheckersPieces(game.board, 'white');
  const redLeft = countCheckersPieces(game.board, 'red');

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
          <span className="ea-header-title">👑 Dame</span>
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
                <span style={{ fontSize: '3rem' }} aria-hidden="true">⚫🔴</span>
                <div>
                  <h1 className="ea-setup-hero-title">Dame (2 Spieler)</h1>
                  <p className="ea-setup-hero-sub">
                    Klassisches 8×8-Dame mit Schlagzwang, Mehrfachsprüngen und fliegender Dame!
                  </p>
                </div>
              </div>

              <section className="ea-setup-section" aria-label="Raumcode und Name">
                <h2 className="ea-setup-label">Raumcode &amp; dein Name</h2>
                <div className="ea-wie-setup-row">
                  <div className="ea-wie-field">
                    <label htmlFor="dame-room-code">Raumcode (auf beiden Geräten gleich)</label>
                    <div className="ea-wie-code-input-wrap">
                      <input
                        id="dame-room-code"
                        type="text"
                        className="ea-player-input ea-wie-code-input"
                        value={roomCode}
                        maxLength={8}
                        onChange={(e) => {
                          setStartError(null);
                          setPartnerRoomCode(null);
                          setRoomCode(e.target.value.toUpperCase().slice(0, 8));
                        }}
                        placeholder="z.B. DAME42"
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
                    <label htmlFor="dame-player-name">Dein Name</label>
                    <input
                      id="dame-player-name"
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
                      <strong>{partnerName}</strong> ist im Raum! Du spielst{' '}
                      <strong>{myColor === 'white' ? '⚪ Weiß (beginnt)' : '🔴 Rot'}</strong>.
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
                  onClick={handleStartGame}
                >
                  {isCodeMatch ? `Dame mit ${partnerName} starten!` : 'Raumcode prüfen & starten'}
                </button>
              </div>
            </div>
          </div>
        )}

        {(phase === 'PLAYING' || phase === 'RESULT') && (
          <div className="ea-chk-layout">
            <div className="ea-p2p-topbar">
              <div className={`ea-p2p-score-chip${game.turn === myColor ? ' is-active' : ''}`}>
                <span>{myColor === 'white' ? '⚪' : '🔴'} {playerName.trim() || 'Du'}</span>
                <strong>
                  {myColor === 'white' ? whiteLeft : redLeft} Steine · ⚔ {game.capturedCount[myColor]}
                </strong>
              </div>
              <div className="ea-p2p-turn-badge">
                {game.winner ? (
                  <strong>{game.winner === myColor ? '🏆 Du gewinnst!' : `${partnerName} gewinnt!`}</strong>
                ) : isMyTurn ? (
                  <strong>
                    {game.forcedPiece
                      ? '⚡ Nochmal schlagen!'
                      : hasMandatoryCapture
                        ? '⚡ Schlagzwang! Du bist dran'
                        : 'Du bist dran!'}
                  </strong>
                ) : (
                  <span>⏳ {partnerName} ist dran…</span>
                )}
              </div>
              <div className={`ea-p2p-score-chip${game.turn !== myColor ? ' is-active' : ''}`}>
                <span>{myColor === 'white' ? '🔴' : '⚪'} {partnerName}</span>
                <strong>
                  {myColor === 'white' ? redLeft : whiteLeft} Steine · ⚔{' '}
                  {game.capturedCount[myColor === 'white' ? 'red' : 'white']}
                </strong>
              </div>
            </div>

            {lastActionText && (
              <div className="ea-p2p-action-banner" key={`act-${moveSeq}`} role="status">
                {lastActionText}
              </div>
            )}

            <div className="ea-chk-board" role="grid" aria-label="Dame-Brett 8x8">
              {rowIndices.map((r) =>
                colIndices.map((c) => {
                  const dark = isDarkSquare(r, c);
                  const piece = game.board[r][c];
                  const isSel = selected?.r === r && selected?.c === c;
                  const isTarget = selectedTargets.has(`${r},${c}`);
                  const isCaptureTarget = selectedTargets.get(`${r},${c}`) === true;
                  const isOrigin =
                    game.lastMove !== null &&
                    game.lastMove.fromR === r &&
                    game.lastMove.fromC === c;
                  const isLanded =
                    game.lastMove !== null &&
                    game.lastMove.toR === r &&
                    game.lastMove.toC === c;
                  const isCapturedSq =
                    game.lastMove?.captured !== undefined &&
                    game.lastMove.captured.r === r &&
                    game.lastMove.captured.c === c;
                  const isLast = isOrigin || isLanded;
                  const mustMovePiece =
                    isMyTurn &&
                    piece?.color === myColor &&
                    hasMandatoryCapture &&
                    legalMoves.some((m) => m.fromR === r && m.fromC === c);

                  const sign = myColor === 'white' ? 1 : -1;
                  const dx =
                    isLanded && game.lastMove
                      ? (game.lastMove.fromC - game.lastMove.toC) * sign
                      : 0;
                  const dy =
                    isLanded && game.lastMove
                      ? (game.lastMove.fromR - game.lastMove.toR) * sign
                      : 0;

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      className={`ea-chk-sq ${dark ? 'is-dark' : 'is-light'}${isSel ? ' is-selected' : ''}${isLast ? ' is-last' : ''}${isLanded ? ' is-just-landed' : ''}${isTarget ? ' is-target' : ''}${isCaptureTarget ? ' is-capture' : ''}`}
                      onClick={() => handleSquareClick(r, c)}
                      disabled={!dark || (!isMyTurn && phase === 'PLAYING')}
                      aria-label={`Feld ${r + 1}-${c + 1}${piece ? ` ${piece.color}${piece.king ? ' Dame' : ''}` : ''}`}
                    >
                      {isOrigin && !piece && (
                        <span className="ea-chk-origin-ring" aria-hidden="true" />
                      )}
                      {isCapturedSq && (
                        <span
                          key={`cap-${moveSeq}`}
                          className="ea-chk-capture-fx"
                          aria-hidden="true"
                        >
                          💥
                        </span>
                      )}
                      {piece && (
                        <span
                          key={isLanded ? `mv-${moveSeq}` : 'st'}
                          className={`ea-chk-piece-wrap${isLanded && moveSeq > 0 ? ' is-gliding' : ''}`}
                          style={
                            isLanded && moveSeq > 0
                              ? ({ '--dx': dx, '--dy': dy } as CSSProperties)
                              : undefined
                          }
                        >
                          <span
                            className={`ea-chk-piece is-${piece.color}${piece.king ? ' is-king' : ''}${mustMovePiece ? ' is-must' : ''}`}
                          >
                            {piece.king ? '👑' : ''}
                          </span>
                        </span>
                      )}
                      {isTarget && !piece && <span className="ea-chk-dot" aria-hidden="true" />}
                    </button>
                  );
                }),
              )}
            </div>

            {phase === 'RESULT' && (
              <div className="ea-victory-actions" style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={() => {
                    resetGame();
                    transportRef.current?.send({
                      type: 'REMATCH',
                      senderId: transportRef.current.senderId,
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
            closeConnection();
            onBackToLauncher();
          }}
        />
      )}
    </div>
  );
}
