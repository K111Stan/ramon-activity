import { useCallback, useEffect, useRef, useState } from 'react';
import { generateRoomCode, normalizeRoomCode } from '../../data/werIstEs';
import {
  cellKey,
  COL_LABELS,
  evaluateShot,
  FLEET_SPECS,
  formatCoord,
  GRID_SIZE,
  placeFleetRandomly,
  type CellShotState,
  type PlacedShip,
} from '../../engine/battleship';
import {
  playCardFlip,
  playGentleMiss,
  playSuccessFanfare,
  playVictoryFanfare,
  speakGerman,
  stopSpeech,
} from '../../utils/audio';
import {
  connectBattleshipRoom,
  type BattleshipConnection,
  type BattleshipMessage,
} from '../../utils/battleshipSync';
import type { RoomSyncStatus } from '../../utils/roomSync';

export type BattleshipMode = 'remote' | 'local';
type BattleshipPhase = 'SETUP' | 'PLACING' | 'HANDOFF' | 'PLAYING' | 'RESULT';

export interface BattleshipAppProps {
  onBackToLauncher: () => void;
}

function buildShipCellMap(fleet: PlacedShip[]): Map<string, PlacedShip> {
  const m = new Map<string, PlacedShip>();
  for (const s of fleet) {
    for (const c of s.cells) {
      m.set(cellKey(c.r, c.c), s);
    }
  }
  return m;
}

function SeaGrid({
  title,
  fleet,
  shots,
  showShips,
  interactive,
  onCellClick,
  compact = false,
}: {
  title: string;
  fleet?: PlacedShip[];
  shots: Record<string, CellShotState>;
  showShips: boolean;
  interactive: boolean;
  onCellClick?: (r: number, c: number) => void;
  compact?: boolean;
}) {
  const shipMap = fleet && showShips ? buildShipCellMap(fleet) : new Map<string, PlacedShip>();

  return (
    <div className={`ea-ship-grid-panel${compact ? ' is-compact' : ''}`}>
      <h3 className="ea-ship-grid-title">{title}</h3>
      <div className="ea-ship-grid-wrap">
        <div className="ea-ship-col-head">
          <span />
          {COL_LABELS.map((lbl) => (
            <span key={lbl} className="ea-ship-axis">
              {lbl}
            </span>
          ))}
        </div>
        {Array.from({ length: GRID_SIZE }, (_, r) => (
          <div key={r} className="ea-ship-row">
            <span className="ea-ship-axis">{r + 1}</span>
            {Array.from({ length: GRID_SIZE }, (_, c) => {
              const key = cellKey(r, c);
              const shot = shots[key] ?? 'unknown';
              const ship = shipMap.get(key);
              const canTap = interactive && shot === 'unknown';
              let cls = 'ea-ship-cell';
              if (ship) cls += ' has-ship';
              if (shot === 'miss') cls += ' is-miss';
              if (shot === 'hit') cls += ' is-hit';
              if (shot === 'sunk') cls += ' is-sunk';
              if (canTap) cls += ' is-target';

              let content = '';
              if (shot === 'miss') content = '•';
              else if (shot === 'hit') content = '💥';
              else if (shot === 'sunk') content = '🏴‍☠️';
              else if (ship) content = ship.emoji;

              return (
                <button
                  key={key}
                  type="button"
                  className={cls}
                  disabled={!canTap}
                  aria-label={`${formatCoord(r, c)} ${shot}`}
                  onClick={() => canTap && onCellClick?.(r, c)}
                >
                  {content}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function BattleshipApp({ onBackToLauncher }: BattleshipAppProps) {
  const [mode, setMode] = useState<BattleshipMode>('remote');
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [player1Name, setPlayer1Name] = useState('Spieler 1');
  const [player2Name, setPlayer2Name] = useState('Spieler 2');
  const [phase, setPhase] = useState<BattleshipPhase>('SETUP');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  // Fleets & shots
  const [p1Fleet, setP1Fleet] = useState<PlacedShip[]>(() => placeFleetRandomly());
  const [p2Fleet, setP2Fleet] = useState<PlacedShip[]>(() => placeFleetRandomly());
  const [p1ShotsReceived, setP1ShotsReceived] = useState<Record<string, CellShotState>>({});
  const [p2ShotsReceived, setP2ShotsReceived] = useState<Record<string, CellShotState>>({});

  // Local turn state: 1 or 2
  const [placingPlayer, setPlacingPlayer] = useState<1 | 2>(1);
  const [localTurn, setLocalTurn] = useState<1 | 2>(1);
  const [handoffMessage, setHandoffMessage] = useState('');
  const [nextPhaseAfterHandoff, setNextPhaseAfterHandoff] = useState<'PLACING' | 'PLAYING'>('PLAYING');

  // Remote sync state
  const connRef = useRef<BattleshipConnection | null>(null);
  const [syncStatus, setSyncStatus] = useState<RoomSyncStatus>('disconnected');
  const [partnerName, setPartnerName] = useState('Mitspieler');
  const [partnerRoomCode, setPartnerRoomCode] = useState<string | null>(null);
  const [partnerReady, setPartnerReady] = useState(false);
  const [myReady, setMyReady] = useState(false);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [isMyTurnRemote, setIsMyTurnRemote] = useState(false);
  const [waitingShotReply, setWaitingShotReply] = useState(false);
  const [reconnectNonce, setReconnectNonce] = useState(0);

  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [winnerName, setWinnerName] = useState<string | null>(null);

  // Refs for callbacks
  const p1FleetRef = useRef(p1Fleet);
  p1FleetRef.current = p1Fleet;
  const p1ShotsRef = useRef(p1ShotsReceived);
  p1ShotsRef.current = p1ShotsReceived;
  const partnerNameRef = useRef(partnerName);
  partnerNameRef.current = partnerName;
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const voiceRef = useRef(voiceEnabled);
  voiceRef.current = voiceEnabled;

  const closeConnection = useCallback(() => {
    if (connRef.current) {
      connRef.current.close();
      connRef.current = null;
    }
    setSyncStatus('disconnected');
    setPartnerRoomCode(null);
    setPartnerReady(false);
    setPartnerId(null);
  }, []);

  // Live lobby connection in remote mode
  useEffect(() => {
    if (mode !== 'remote') {
      closeConnection();
      return;
    }
    const norm = normalizeRoomCode(roomCode);
    if (norm.length < 3) {
      closeConnection();
      return;
    }

    const timer = window.setTimeout(() => {
      closeConnection();
      const conn = connectBattleshipRoom(
        norm,
        player1Name.trim() || 'Spieler',
        (st) => {
          setSyncStatus(st);
          if (st !== 'connected') {
            setPartnerRoomCode(null);
            setPartnerReady(false);
          }
        },
        (msg: BattleshipMessage) => {
          if (msg.type === 'HELLO') {
            const pName = msg.name || 'Mitspieler';
            setPartnerName(pName);
            setPartnerRoomCode(msg.roomCode);
            setPartnerReady(msg.ready);
            setPartnerId(msg.senderId);
          } else if (msg.type === 'SHOT') {
            const res = evaluateShot(p1FleetRef.current, p1ShotsRef.current, msg.r, msg.c);
            setP1ShotsReceived(res.nextShots);
            conn.send({
              type: 'SHOT_RESULT',
              senderId: conn.senderId,
              r: msg.r,
              c: msg.c,
              outcome: res.outcome === 'already' ? 'miss' : res.outcome,
              shipName: res.shipName,
              sunkCells: res.sunkCells,
              allSunk: res.allSunk,
            });
            const coord = formatCoord(msg.r, msg.c);
            if (res.allSunk) {
              playGentleMiss(soundRef.current);
              speakGerman(`${partnerNameRef.current} hat alle deine Schiffe versenkt!`, voiceRef.current);
              setWinnerName(partnerNameRef.current);
              setPhase('RESULT');
            } else if (res.outcome === 'miss') {
              playCardFlip(soundRef.current);
              setStatusBanner(`${partnerNameRef.current} schoss auf ${coord} – Wasser! Du bist dran!`);
              setIsMyTurnRemote(true);
            } else if (res.outcome === 'sunk') {
              playGentleMiss(soundRef.current);
              setStatusBanner(`${partnerNameRef.current} hat dein ${res.shipName} (${coord}) versenkt!`);
            } else {
              playGentleMiss(soundRef.current);
              setStatusBanner(`${partnerNameRef.current} traf auf ${coord}!`);
            }
          } else if (msg.type === 'SHOT_RESULT') {
            setWaitingShotReply(false);
            const coord = formatCoord(msg.r, msg.c);
            setP2ShotsReceived((prev) => {
              const next = { ...prev };
              if (msg.outcome === 'sunk' && msg.sunkCells) {
                for (const cell of msg.sunkCells) {
                  next[cellKey(cell.r, cell.c)] = 'sunk';
                }
              } else {
                next[cellKey(msg.r, msg.c)] = msg.outcome;
              }
              return next;
            });

            if (msg.allSunk) {
              playVictoryFanfare(soundRef.current);
              speakGerman(`Sieg! Alle gegnerischen Schiffe versenkt!`, voiceRef.current);
              setWinnerName(player1Name.trim() || 'Du');
              setPhase('RESULT');
            } else if (msg.outcome === 'sunk') {
              playSuccessFanfare(soundRef.current);
              speakGerman(`${msg.shipName ?? 'Schiff'} versenkt! Du darfst nochmal!`, voiceRef.current);
              setStatusBanner(`🏴‍☠️ Treffer auf ${coord} – ${msg.shipName} versenkt! Du bist nochmal dran!`);
              setIsMyTurnRemote(true);
            } else if (msg.outcome === 'hit') {
              playSuccessFanfare(soundRef.current);
              speakGerman(`Treffer auf ${coord}! Nochmal!`, voiceRef.current);
              setStatusBanner(`💥 Treffer auf ${coord}! Du darfst nochmal schießen!`);
              setIsMyTurnRemote(true);
            } else {
              playGentleMiss(soundRef.current);
              speakGerman(`Platsch! Wasser auf ${coord}.`, voiceRef.current);
              setStatusBanner(`💦 Wasser auf ${coord} – ${partnerNameRef.current} ist dran!`);
              setIsMyTurnRemote(false);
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
  }, [mode, roomCode, reconnectNonce, closeConnection]);

  useEffect(() => {
    if (mode === 'remote' && connRef.current) {
      connRef.current.updatePresence(player1Name.trim() || 'Spieler', myReady);
    }
  }, [player1Name, myReady, mode]);

  // Start remote battle automatically once both players confirmed their fleet
  useEffect(() => {
    if (mode === 'remote' && phase === 'PLACING' && myReady && partnerReady && connRef.current && partnerId) {
      const iGoFirst = connRef.current.senderId < partnerId;
      setIsMyTurnRemote(iGoFirst);
      setStatusBanner(
        iGoFirst
          ? 'Du beginnst! Tippe auf ein Feld im gegnerischen Meer.'
          : `${partnerName} beginnt – warte auf den ersten Schuss!`,
      );
      setPhase('PLAYING');
    }
  }, [mode, phase, myReady, partnerReady, partnerId, partnerName]);

  useEffect(() => {
    return () => {
      closeConnection();
      stopSpeech();
    };
  }, [closeConnection]);

  const startSetup = () => {
    setP1Fleet(placeFleetRandomly());
    setP2Fleet(placeFleetRandomly());
    setP1ShotsReceived({});
    setP2ShotsReceived({});
    setPlacingPlayer(1);
    setLocalTurn(1);
    setMyReady(false);
    setWinnerName(null);
    setStatusBanner(null);
    setWaitingShotReply(false);
    setPhase('PLACING');
    playCardFlip(soundEnabled);
  };

  const handleConfirmFleet = () => {
    if (mode === 'remote') {
      setMyReady(true);
      setStatusBanner(`Flotte bereit! Warte auf ${partnerName}…`);
      return;
    }

    // Local pass-and-play
    if (placingPlayer === 1) {
      setPlacingPlayer(2);
      setNextPhaseAfterHandoff('PLACING');
      setHandoffMessage(`Gerät an ${player2Name.trim() || 'Spieler 2'} weitergeben, um Schiffe aufzustellen!`);
      setPhase('HANDOFF');
    } else {
      setLocalTurn(1);
      setNextPhaseAfterHandoff('PLAYING');
      setHandoffMessage(`Alle Schiffe stehen! Gerät an ${player1Name.trim() || 'Spieler 1'} geben!`);
      setPhase('HANDOFF');
    }
  };

  const handleFireShot = (r: number, c: number) => {
    if (phase !== 'PLAYING') return;

    if (mode === 'remote') {
      if (!isMyTurnRemote || waitingShotReply) return;
      setWaitingShotReply(true);
      setStatusBanner(`Schuss auf ${formatCoord(r, c)} unterwegs…`);
      connRef.current?.send({
        type: 'SHOT',
        senderId: connRef.current.senderId,
        r,
        c,
      });
      return;
    }

    // Local pass-and-play
    const isP1 = localTurn === 1;
    const targetFleet = isP1 ? p2Fleet : p1Fleet;
    const targetShots = isP1 ? p2ShotsReceived : p1ShotsReceived;
    const res = evaluateShot(targetFleet, targetShots, r, c);
    if (res.outcome === 'already') return;

    if (isP1) setP2ShotsReceived(res.nextShots);
    else setP1ShotsReceived(res.nextShots);

    const coord = formatCoord(r, c);
    const activeName = isP1 ? player1Name.trim() || 'Spieler 1' : player2Name.trim() || 'Spieler 2';
    const otherName = isP1 ? player2Name.trim() || 'Spieler 2' : player1Name.trim() || 'Spieler 1';

    if (res.allSunk) {
      playVictoryFanfare(soundEnabled);
      speakGerman(`Hurra! ${activeName} hat alle Schiffe versenkt!`, voiceEnabled);
      setWinnerName(activeName);
      setPhase('RESULT');
    } else if (res.outcome === 'sunk') {
      playSuccessFanfare(soundEnabled);
      speakGerman(`${res.shipName} versenkt! Nochmal!`, voiceEnabled);
      setStatusBanner(`🏴‍☠️ ${coord}: ${res.shipName} versenkt! ${activeName} darf nochmal!`);
    } else if (res.outcome === 'hit') {
      playSuccessFanfare(soundEnabled);
      speakGerman(`Treffer auf ${coord}! Nochmal!`, voiceEnabled);
      setStatusBanner(`💥 Treffer auf ${coord}! ${activeName} darf nochmal!`);
    } else {
      playGentleMiss(soundEnabled);
      speakGerman(`Wasser auf ${coord}. ${otherName} ist dran!`, voiceEnabled);
      setLocalTurn(isP1 ? 2 : 1);
      setNextPhaseAfterHandoff('PLAYING');
      setHandoffMessage(`💦 Wasser auf ${coord}! Gerät an ${otherName} weitergeben.`);
      setPhase('HANDOFF');
    }
  };

  const normCode = normalizeRoomCode(roomCode);
  const isCodeMatch = syncStatus === 'connected' && partnerRoomCode === normCode;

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
          <span className="ea-header-title">Schiffe versenken</span>
        </div>
        <div className="ea-header-actions">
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
                setMyReady(false);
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
                <span style={{ fontSize: '3.2rem' }} aria-hidden="true">🏴‍☠️</span>
                <div>
                  <h1 className="ea-setup-hero-title">Schiffe versenken</h1>
                  <p className="ea-setup-hero-sub">
                    8×8-Meer mit 5 Schiffen – spielt entfernt über Raumcode oder abwechselnd lokal!
                  </p>
                </div>
              </div>

              <section className="ea-setup-section" aria-label="Verbindungsart">
                <h2 className="ea-setup-label">1. Wie spielt ihr?</h2>
                <div className="ea-setup-modes">
                  <button
                    type="button"
                    className={`ea-mode-card${mode === 'remote' ? ' is-selected' : ''}`}
                    aria-pressed={mode === 'remote'}
                    onClick={() => setMode('remote')}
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
                    className={`ea-mode-card${mode === 'local' ? ' is-selected' : ''}`}
                    aria-pressed={mode === 'local'}
                    onClick={() => setMode('local')}
                  >
                    <span style={{ fontSize: '2rem' }} aria-hidden="true">🛋️</span>
                    <span>
                      <strong className="ea-mode-card-title" style={{ display: 'block' }}>
                        Lokal (1 Gerät)
                      </strong>
                      <span className="ea-mode-card-desc">
                        Abwechselnd auf einem Tablet mit Sichtschutz-Übergabe
                      </span>
                    </span>
                  </button>
                </div>
              </section>

              <section className="ea-setup-section" aria-label="Raumcode und Namen">
                <h2 className="ea-setup-label">
                  {mode === 'remote' ? '2. Raumcode & dein Name' : '2. Spielernamen'}
                </h2>
                <div className="ea-wie-setup-row">
                  {mode === 'remote' ? (
                    <div className="ea-wie-field">
                      <label htmlFor="ship-room-code">Raumcode (auf beiden Geräten gleich)</label>
                      <div className="ea-wie-code-input-wrap">
                        <input
                          id="ship-room-code"
                          type="text"
                          className="ea-player-input ea-wie-code-input"
                          value={roomCode}
                          maxLength={8}
                          onChange={(e) => setRoomCode(normalizeRoomCode(e.target.value))}
                        />
                        <button
                          type="button"
                          className="ea-pill-btn"
                          onClick={() => setRoomCode(generateRoomCode())}
                        >
                          🎲 Neuer Code
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="ea-wie-field">
                      <label htmlFor="ship-p2-name">Spieler 2</label>
                      <input
                        id="ship-p2-name"
                        type="text"
                        className="ea-player-input"
                        value={player2Name}
                        maxLength={18}
                        onChange={(e) => setPlayer2Name(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="ea-wie-field">
                    <label htmlFor="ship-p1-name">{mode === 'remote' ? 'Dein Name' : 'Spieler 1'}</label>
                    <input
                      id="ship-p1-name"
                      type="text"
                      className="ea-player-input"
                      value={player1Name}
                      maxLength={18}
                      onChange={(e) => setPlayer1Name(e.target.value)}
                    />
                  </div>
                </div>

                {mode === 'remote' && (
                  <div className={`ea-wie-lobby-status is-${isCodeMatch ? 'connected' : syncStatus}`} role="status">
                    {normCode.length < 3 ? (
                      <span>ℹ️ Bitte einen Raumcode mit mindestens 3 Zeichen eingeben.</span>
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
                )}
              </section>

              <div className="ea-setup-submit">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  disabled={mode === 'remote' && (normCode.length < 3 || !isCodeMatch)}
                  onClick={startSetup}
                >
                  {mode === 'remote'
                    ? isCodeMatch
                      ? `Schiffe aufstellen mit ${partnerName}!`
                      : 'Warte auf Mitspieler…'
                    : 'Schiffe aufstellen!'}
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'PLACING' && (
          <div className="ea-ship-place-wrap">
            <div className="ea-ship-place-card">
              <h2 className="ea-setup-label" style={{ textAlign: 'center' }}>
                {mode === 'local'
                  ? `${placingPlayer === 1 ? player1Name : player2Name}: Flotte aufstellen`
                  : `${player1Name}: Deine Flotte aufstellen`}
              </h2>
              {statusBanner && <div className="ea-wie-banner">{statusBanner}</div>}

              <SeaGrid
                title="Dein Meer (8 × 8)"
                fleet={mode === 'local' && placingPlayer === 2 ? p2Fleet : p1Fleet}
                shots={{}}
                showShips
                interactive={false}
              />

              <div className="ea-ship-fleet-legend">
                {FLEET_SPECS.map((s) => (
                  <span key={s.id} className="ea-wie-pill">
                    {s.emoji} {s.name} ({s.length})
                  </span>
                ))}
              </div>

              <div className="ea-victory-actions">
                <button
                  type="button"
                  className="ea-btn ea-btn-mint"
                  disabled={myReady}
                  onClick={() => {
                    playCardFlip(soundEnabled);
                    if (mode === 'local' && placingPlayer === 2) {
                      setP2Fleet(placeFleetRandomly());
                    } else {
                      setP1Fleet(placeFleetRandomly());
                    }
                  }}
                >
                  🎲 Schiffe neu verteilen
                </button>
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  disabled={myReady}
                  onClick={handleConfirmFleet}
                >
                  {myReady ? 'Warte auf Mitspieler…' : 'Flotte fertig! →'}
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'HANDOFF' && (
          <div className="ea-victory-screen">
            <div className="ea-victory-card">
              <span style={{ fontSize: '3.4rem' }} aria-hidden="true">🙈</span>
              <h1 className="ea-victory-title">Gerät weitergeben!</h1>
              <p className="ea-victory-subtitle">{handoffMessage}</p>
              <button
                type="button"
                className="ea-btn ea-btn-primary"
                onClick={() => {
                  setStatusBanner(null);
                  setPhase(nextPhaseAfterHandoff);
                }}
              >
                Ich bin bereit – weiter! →
              </button>
            </div>
          </div>
        )}

        {phase === 'PLAYING' && (
          <div className="ea-ship-battle-wrap">
            <div className="ea-wie-topbar">
              <div className="ea-wie-status-pills">
                {mode === 'remote' ? (
                  <>
                    <span className="ea-wie-pill">
                      Code: <strong>{normCode}</strong>
                    </span>
                    <span className={`ea-wie-pill ${isMyTurnRemote ? 'ea-wie-pill--connected' : 'ea-wie-pill--waiting'}`}>
                      {isMyTurnRemote ? '🎯 Du bist dran!' : `⏳ ${partnerName} schießt…`}
                    </span>
                  </>
                ) : (
                  <span className="ea-wie-pill ea-wie-pill--connected">
                    🎯 {localTurn === 1 ? player1Name : player2Name} ist dran!
                  </span>
                )}
              </div>
            </div>

            {statusBanner && <div className="ea-wie-banner">{statusBanner}</div>}

            <div className="ea-ship-battle-grids">
              <SeaGrid
                title={
                  mode === 'remote'
                    ? `Meer von ${partnerName} (hier schießen!)`
                    : `Ziel-Meer (hier schießen!)`
                }
                shots={mode === 'local' && localTurn === 2 ? p1ShotsReceived : p2ShotsReceived}
                showShips={false}
                interactive={mode === 'local' || (isMyTurnRemote && !waitingShotReply)}
                onCellClick={handleFireShot}
              />

              <SeaGrid
                title="Dein eigenes Meer"
                fleet={mode === 'local' && localTurn === 2 ? p2Fleet : p1Fleet}
                shots={mode === 'local' && localTurn === 2 ? p2ShotsReceived : p1ShotsReceived}
                showShips
                interactive={false}
                compact
              />
            </div>
          </div>
        )}

        {phase === 'RESULT' && (
          <div className="ea-victory-screen">
            <div className="ea-victory-card">
              <span style={{ fontSize: '3.6rem' }} aria-hidden="true">🏆</span>
              <h1 className="ea-victory-title">{winnerName} gewinnt!</h1>
              <p className="ea-victory-subtitle">Alle Schiffe der gegnerischen Flotte wurden versenkt!</p>
              <div className="ea-victory-actions">
                <button type="button" className="ea-btn ea-btn-primary" onClick={startSetup}>
                  Nochmal spielen
                </button>
                <button
                  type="button"
                  className="ea-btn ea-btn-mint"
                  onClick={() => {
                    setMyReady(false);
                    setPhase('SETUP');
                  }}
                >
                  Zur Lobby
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
