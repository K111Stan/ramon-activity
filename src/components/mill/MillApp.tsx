import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { generateRoomCode, validateRoomCode } from '../../data/werIstEs';
import {
  countMillStones,
  createInitialMillState,
  getPlayerPhase,
  getRemovableNodes,
  getValidDestinations,
  isNodeInMill,
  MILL_LINES,
  MILL_NODES,
  moveStone,
  oppositeMillColor,
  placeStone,
  removeStone,
  type MillColor,
  type MillState,
} from '../../engine/mill';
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

type MillMessage =
  | { type: 'HELLO'; senderId: string; name: string; roomCode: string }
  | { type: 'START_GAME'; senderId: string }
  | {
      type: 'SYNC_STATE';
      senderId: string;
      game: MillState;
      yourColor: MillColor;
      phase: 'PLAYING' | 'RESULT';
    }
  | { type: 'PLACE'; senderId: string; node: number }
  | { type: 'MOVE'; senderId: string; from: number; to: number }
  | { type: 'REMOVE'; senderId: string; node: number }
  | { type: 'REMATCH'; senderId: string };

type MillAppPhase = 'SETUP' | 'PLAYING' | 'RESULT';

export interface MillAppProps {
  onBackToLauncher: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

const BOARD_PADDING = 44;
const STEP = 58;
const SVG_SIZE = BOARD_PADDING * 2 + STEP * 6;

function nodePos(idx: number): { cx: number; cy: number } {
  const n = MILL_NODES[idx];
  return {
    cx: BOARD_PADDING + n.x * STEP,
    cy: BOARD_PADDING + n.y * STEP,
  };
}

export function MillApp({
  onBackToLauncher,
  darkMode = false,
  onToggleDarkMode,
}: MillAppProps) {
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [playerName, setPlayerName] = useState<string>('Spieler 1');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [phase, setPhase] = useState<MillAppPhase>('SETUP');

  // Connection state
  const transportRef = useRef<RoomTransport<MillMessage> | null>(null);
  const [syncStatus, setSyncStatus] = useState<RoomSyncStatus>('disconnected');
  const [partnerName, setPartnerName] = useState('Mitspieler');
  const [partnerRoomCode, setPartnerRoomCode] = useState<string | null>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [mySenderId, setMySenderId] = useState<string>('');
  const [assignedColor, setAssignedColor] = useState<MillColor | null>(null);
  const [partnerDisconnect, setPartnerDisconnect] = useState<{
    reason: PartnerDisconnectReason;
  } | null>(null);
  const [reconnectNonce, setReconnectNonce] = useState(0);
  const [startError, setStartError] = useState<string | null>(null);

  // Game state
  const [game, setGame] = useState<MillState>(() => createInitialMillState());
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const [lastEvent, setLastEvent] = useState<{
    type: 'place' | 'move' | 'remove';
    node: number;
    from?: number;
    color: MillColor;
    seq: number;
    text: string;
  } | null>(null);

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
  const seqRef = useRef(0);

  const myColor: MillColor = useMemo(() => {
    if (assignedColor) return assignedColor;
    if (!mySenderId || !partnerId) return 'white';
    return mySenderId < partnerId ? 'white' : 'black';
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
    setGame(createInitialMillState());
    setSelectedNode(null);
    setLastEvent(null);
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
      const transport = createRoomTransport<MillMessage>(
        `fantasie-spielewelt-muehle-${norm}`,
        'mill',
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
                yourColor: oppositeMillColor(myColorRef.current),
                phase: phaseRef.current,
              });
            }
          } else if (msg.type === 'START_GAME' || msg.type === 'REMATCH') {
            setAssignedColor(null);
            resetGameRef.current();
          } else if (msg.type === 'SYNC_STATE') {
            setAssignedColor(msg.yourColor);
            setGame(msg.game);
            setSelectedNode(null);
            setPartnerDisconnect(null);
            setPhase(msg.phase);
          } else if (msg.type === 'PLACE') {
            setGame((prev) => {
              const next = placeStone(prev, msg.node);
              if (!next) return prev;
              const oppCol = oppositeMillColor(myColorRef.current);
              const dot = oppCol === 'white' ? '⚪' : '⚫';
              seqRef.current += 1;
              setLastEvent({
                type: 'place',
                node: msg.node,
                color: oppCol,
                seq: seqRef.current,
                text: next.pendingRemove
                  ? `🎯 ${partnerNameRef.current} hat eine Mühle gebaut!`
                  : `${dot} ${partnerNameRef.current} setzte einen Stein`,
              });
              if (next.winner) {
                if (next.winner === myColorRef.current) playVictoryFanfare(soundRef.current);
                else playGentleMiss(soundRef.current);
                setPhase('RESULT');
              } else {
                playCardFlip(soundRef.current);
              }
              return next;
            });
            setSelectedNode(null);
          } else if (msg.type === 'MOVE') {
            setGame((prev) => {
              const next = moveStone(prev, msg.from, msg.to);
              if (!next) return prev;
              const oppCol = oppositeMillColor(myColorRef.current);
              const dot = oppCol === 'white' ? '⚪' : '⚫';
              seqRef.current += 1;
              setLastEvent({
                type: 'move',
                from: msg.from,
                node: msg.to,
                color: oppCol,
                seq: seqRef.current,
                text: next.pendingRemove
                  ? `🎯 ${partnerNameRef.current} zog in eine Mühle!`
                  : `${dot} ${partnerNameRef.current} verschob einen Stein`,
              });
              if (next.winner) {
                if (next.winner === myColorRef.current) playVictoryFanfare(soundRef.current);
                else playGentleMiss(soundRef.current);
                setPhase('RESULT');
              } else {
                playCardFlip(soundRef.current);
              }
              return next;
            });
            setSelectedNode(null);
          } else if (msg.type === 'REMOVE') {
            setGame((prev) => {
              const next = removeStone(prev, msg.node);
              if (!next) return prev;
              seqRef.current += 1;
              setLastEvent({
                type: 'remove',
                node: msg.node,
                color: myColorRef.current,
                seq: seqRef.current,
                text: `💥 ${partnerNameRef.current} nahm deinen Stein weg!`,
              });
              if (next.winner) {
                if (next.winner === myColorRef.current) playVictoryFanfare(soundRef.current);
                else playGentleMiss(soundRef.current);
                setPhase('RESULT');
              } else {
                playGentleMiss(soundRef.current);
              }
              return next;
            });
            setSelectedNode(null);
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

  const isMyTurn = phase === 'PLAYING' && game.turn === myColor && !game.winner;
  const myPhase = getPlayerPhase(game, myColor);
  const validDests = useMemo(
    () => (selectedNode !== null ? new Set(getValidDestinations(game, selectedNode)) : new Set<number>()),
    [game, selectedNode],
  );
  const removableSet = useMemo(() => {
    if (!isMyTurn || !game.pendingRemove) return new Set<number>();
    return new Set(getRemovableNodes(game.board, oppositeMillColor(myColor)));
  }, [game.board, game.pendingRemove, isMyTurn, myColor]);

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

  const handleNodeClick = (nodeIdx: number) => {
    if (!isMyTurn) return;

    // 1. Remove opponent stone after closing a mill
    if (game.pendingRemove) {
      if (!removableSet.has(nodeIdx)) return;
      const next = removeStone(game, nodeIdx);
      if (!next) return;
      setGame(next);
      seqRef.current += 1;
      setLastEvent({
        type: 'remove',
        node: nodeIdx,
        color: oppositeMillColor(myColor),
        seq: seqRef.current,
        text: '💥 Du nahmst einen Gegnerstein weg!',
      });
      transportRef.current?.send({
        type: 'REMOVE',
        senderId: transportRef.current.senderId,
        node: nodeIdx,
      });
      if (next.winner) {
        playVictoryFanfare(soundEnabled);
        setPhase('RESULT');
      } else {
        playSuccessFanfare(soundEnabled);
      }
      return;
    }

    // 2. Placing phase
    if (myPhase === 'PLACING') {
      if (game.board[nodeIdx] !== null) return;
      const next = placeStone(game, nodeIdx);
      if (!next) return;
      setGame(next);
      seqRef.current += 1;
      setLastEvent({
        type: 'place',
        node: nodeIdx,
        color: myColor,
        seq: seqRef.current,
        text: next.pendingRemove ? '🎯 Mühle! Nimm einen Gegnerstein weg' : 'Du setztest einen Stein',
      });
      transportRef.current?.send({
        type: 'PLACE',
        senderId: transportRef.current.senderId,
        node: nodeIdx,
      });
      if (next.winner) {
        playVictoryFanfare(soundEnabled);
        setPhase('RESULT');
      } else if (next.pendingRemove) {
        playSuccessFanfare(soundEnabled);
      } else {
        playCardFlip(soundEnabled);
      }
      return;
    }

    // 3. Moving / Flying phase
    if (selectedNode !== null && validDests.has(nodeIdx)) {
      const next = moveStone(game, selectedNode, nodeIdx);
      if (!next) return;
      setGame(next);
      seqRef.current += 1;
      setLastEvent({
        type: 'move',
        from: selectedNode,
        node: nodeIdx,
        color: myColor,
        seq: seqRef.current,
        text: next.pendingRemove ? '🎯 Mühle! Nimm einen Gegnerstein weg' : 'Du verschobst einen Stein',
      });
      transportRef.current?.send({
        type: 'MOVE',
        senderId: transportRef.current.senderId,
        from: selectedNode,
        to: nodeIdx,
      });
      setSelectedNode(null);
      if (next.winner) {
        playVictoryFanfare(soundEnabled);
        setPhase('RESULT');
      } else if (next.pendingRemove) {
        playSuccessFanfare(soundEnabled);
      } else {
        playCardFlip(soundEnabled);
      }
      return;
    }

    if (game.board[nodeIdx] === myColor) {
      setSelectedNode(nodeIdx === selectedNode ? null : nodeIdx);
      playCardFlip(soundEnabled);
    } else {
      setSelectedNode(null);
    }
  };

  const codeCheck = validateRoomCode(roomCode);
  const normCode = codeCheck.normalized;
  const isCodeMatch = codeCheck.valid && syncStatus === 'connected' && partnerRoomCode === normCode;

  const whiteBoard = countMillStones(game.board, 'white');
  const blackBoard = countMillStones(game.board, 'black');
  const oppColor = oppositeMillColor(myColor);

  const statusText = game.winner
    ? game.winner === myColor
      ? '🏆 Du hast gewonnen!'
      : `${partnerName} hat gewonnen!`
    : isMyTurn
      ? game.pendingRemove
        ? '🎯 Mühle! Nimm einen Gegnerstein weg'
        : myPhase === 'PLACING'
          ? 'Setze einen Stein auf ein freies Feld'
          : myPhase === 'FLYING'
            ? '🕊️ Springen erlaubt! Wähle Stein & Ziel'
            : 'Verschiebe einen Stein entlang einer Linie'
      : game.pendingRemove
        ? `⏳ ${partnerName} hat eine Mühle und entfernt einen Stein…`
        : `⏳ ${partnerName} ist dran…`;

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
          <span className="ea-header-title">⊞ Mühle</span>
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
                <span style={{ fontSize: '3rem' }} aria-hidden="true">⚪⚫</span>
                <div>
                  <h1 className="ea-setup-hero-title">Mühle (2 Spieler)</h1>
                  <p className="ea-setup-hero-sub">
                    9 Steine pro Spieler: Setzen, Mühlen bauen, Steine schlagen – und ab 3 Steinen
                    sogar springen!
                  </p>
                </div>
              </div>

              <section className="ea-setup-section" aria-label="Raumcode und Name">
                <h2 className="ea-setup-label">Raumcode &amp; dein Name</h2>
                <div className="ea-wie-setup-row">
                  <div className="ea-wie-field">
                    <label htmlFor="mill-room-code">Raumcode (auf beiden Geräten gleich)</label>
                    <div className="ea-wie-code-input-wrap">
                      <input
                        id="mill-room-code"
                        type="text"
                        className="ea-player-input ea-wie-code-input"
                        value={roomCode}
                        maxLength={8}
                        onChange={(e) => {
                          setStartError(null);
                          setPartnerRoomCode(null);
                          setRoomCode(e.target.value.toUpperCase().slice(0, 8));
                        }}
                        placeholder="z.B. MUHL42"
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
                    <label htmlFor="mill-player-name">Dein Name</label>
                    <input
                      id="mill-player-name"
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
                      <strong>{myColor === 'white' ? '⚪ Weiß (beginnt)' : '⚫ Schwarz'}</strong>.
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
                  {isCodeMatch ? `Mühle mit ${partnerName} starten!` : 'Raumcode prüfen & starten'}
                </button>
              </div>
            </div>
          </div>
        )}

        {(phase === 'PLAYING' || phase === 'RESULT') && (
          <div className="ea-mill-layout">
            <div className="ea-p2p-topbar">
              <div className={`ea-p2p-score-chip${game.turn === myColor ? ' is-active' : ''}`}>
                <span>{myColor === 'white' ? '⚪' : '⚫'} {playerName.trim() || 'Du'}</span>
                <strong>
                  Vorrat: {game.unplaced[myColor]} · Brett: {myColor === 'white' ? whiteBoard : blackBoard}
                </strong>
              </div>
              <div className={`ea-p2p-turn-badge${isMyTurn && game.pendingRemove ? ' is-alert' : ''}`}>
                <strong>{statusText}</strong>
              </div>
              <div className={`ea-p2p-score-chip${game.turn === oppColor ? ' is-active' : ''}`}>
                <span>{oppColor === 'white' ? '⚪' : '⚫'} {partnerName}</span>
                <strong>
                  Vorrat: {game.unplaced[oppColor]} · Brett: {oppColor === 'white' ? whiteBoard : blackBoard}
                </strong>
              </div>
            </div>

            {lastEvent && (
              <div className="ea-p2p-action-banner" key={`evt-${lastEvent.seq}`} role="status">
                {lastEvent.text}
              </div>
            )}

            <div className="ea-mill-board-card">
              <svg
                viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
                className="ea-mill-svg"
                role="img"
                aria-label="Mühle-Spielbrett"
              >
                {/* Board lines drawn from the 16 mill triples */}
                {MILL_LINES.map(([a, b, c]) => {
                  const p1 = nodePos(a);
                  const p3 = nodePos(c);
                  return (
                    <line
                      key={`${a}-${b}-${c}`}
                      x1={p1.cx}
                      y1={p1.cy}
                      x2={p3.cx}
                      y2={p3.cy}
                      className="ea-mill-line"
                    />
                  );
                })}

                {/* Animated move trail */}
                {lastEvent?.type === 'move' && lastEvent.from !== undefined && (() => {
                  const fp = nodePos(lastEvent.from);
                  const tp = nodePos(lastEvent.node);
                  return (
                    <g key={`trail-${lastEvent.seq}`}>
                      <line
                        x1={fp.cx}
                        y1={fp.cy}
                        x2={tp.cx}
                        y2={tp.cy}
                        className="ea-mill-trail"
                      />
                      <circle cx={fp.cx} cy={fp.cy} r={11} className="ea-mill-origin-ring" />
                    </g>
                  );
                })()}

                {/* 24 interactive nodes */}
                {MILL_NODES.map((_, idx) => {
                  const { cx, cy } = nodePos(idx);
                  const stone = game.board[idx];
                  const isSel = selectedNode === idx;
                  const isDest = validDests.has(idx);
                  const isRemovable = removableSet.has(idx);
                  const inMill = stone !== null && isNodeInMill(game.board, idx, stone);
                  const canPlaceHere = isMyTurn && !game.pendingRemove && myPhase === 'PLACING' && stone === null;
                  const isJustPlaced = lastEvent?.type === 'place' && lastEvent.node === idx;
                  const isJustMoved =
                    lastEvent?.type === 'move' &&
                    lastEvent.node === idx &&
                    lastEvent.from !== undefined;
                  const isJustRemoved = lastEvent?.type === 'remove' && lastEvent.node === idx;
                  const fromPos = isJustMoved && lastEvent?.from !== undefined ? nodePos(lastEvent.from) : null;

                  return (
                    <g
                      key={idx}
                      className={`ea-mill-node${isSel ? ' is-selected' : ''}${isDest ? ' is-dest' : ''}${isRemovable ? ' is-removable' : ''}${canPlaceHere ? ' is-placeable' : ''}`}
                      onClick={() => handleNodeClick(idx)}
                      style={{ cursor: isMyTurn && (isRemovable || canPlaceHere || isDest || stone === myColor) ? 'pointer' : 'default' }}
                    >
                      {/* Generous invisible hit area for touchscreens */}
                      <circle cx={cx} cy={cy} r={24} fill="transparent" />

                      {/* Intersection dot */}
                      {!stone && <circle cx={cx} cy={cy} r={isDest ? 10 : 6} className="ea-mill-dot" />}

                      {/* Highlight ring */}
                      {(isSel || isRemovable || isDest) && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={20}
                          className={`ea-mill-ring${isRemovable ? ' is-danger' : isDest ? ' is-dest' : ' is-sel'}`}
                        />
                      )}

                      {/* Place ripple FX */}
                      {isJustPlaced && (
                        <circle
                          key={`rip-${lastEvent.seq}`}
                          cx={cx}
                          cy={cy}
                          r={16}
                          className="ea-mill-ripple"
                        />
                      )}

                      {/* Remove burst FX */}
                      {isJustRemoved && (
                        <g key={`rem-${lastEvent.seq}`}>
                          <circle cx={cx} cy={cy} r={16} className="ea-mill-remove-fx" />
                          <text
                            x={cx}
                            y={cy + 6}
                            textAnchor="middle"
                            fontSize="20"
                            className="ea-mill-remove-emoji"
                          >
                            💥
                          </text>
                        </g>
                      )}

                      {/* Stone */}
                      {stone && (
                        <circle
                          key={isJustPlaced || isJustMoved ? `st-${lastEvent.seq}` : 'st'}
                          cx={cx}
                          cy={cy}
                          r={16}
                          className={`ea-mill-stone is-${stone}${inMill ? ' in-mill' : ''}${isJustPlaced ? ' is-just-placed' : ''}${isJustMoved ? ' is-just-moved' : ''}`}
                          style={
                            isJustMoved && fromPos
                              ? ({
                                  '--mdx': `${fromPos.cx - cx}px`,
                                  '--mdy': `${fromPos.cy - cy}px`,
                                } as CSSProperties)
                              : undefined
                          }
                        />
                      )}
                    </g>
                  );
                })}
              </svg>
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
