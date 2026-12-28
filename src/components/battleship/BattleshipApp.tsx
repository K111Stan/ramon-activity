import { useCallback, useEffect, useRef, useState } from 'react';
import { generateRoomCode, validateRoomCode } from '../../data/werIstEs';
import {
  cellKey,
  COL_LABELS,
  evaluateShot,
  FLEET_SPECS,
  formatCoord,
  GRID_SIZE,
  placeFleetRandomly,
  placeOrMoveShip,
  rotateShipInPlace,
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
type BattleshipPhase = 'SETUP' | 'PLACING' | 'PLAYING' | 'RESULT';

export interface BattleshipAppProps {
  onBackToLauncher: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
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
  subtitle,
  fleet,
  shots,
  showShips,
  interactive,
  allowRetap = false,
  selectedShipId = null,
  onCellClick,
  compact = false,
}: {
  title: string;
  subtitle?: string;
  fleet?: PlacedShip[];
  shots: Record<string, CellShotState>;
  showShips: boolean;
  interactive: boolean;
  allowRetap?: boolean;
  selectedShipId?: string | null;
  onCellClick?: (r: number, c: number) => void;
  compact?: boolean;
}) {
  const shipMap = fleet && showShips ? buildShipCellMap(fleet) : new Map<string, PlacedShip>();

  return (
    <div className={`ea-ship-grid-panel${compact ? ' is-compact' : ''}`}>
      <h3 className="ea-ship-grid-title">{title}</h3>
      {subtitle && <p className="ea-ship-grid-sub">{subtitle}</p>}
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
              const canTap = interactive && (allowRetap || shot === 'unknown');
              let cls = 'ea-ship-cell';
              if (ship) cls += ' has-ship';
              if (ship && selectedShipId && ship.id === selectedShipId) cls += ' is-selected-ship';
              if (shot === 'miss') cls += ' is-miss';
              if (shot === 'hit') cls += ' is-hit';
              if (shot === 'sunk') cls += ' is-sunk';
              if (canTap) cls += ' is-target';

              let content = '';
              if (shot === 'miss') content = '💦';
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

const LOCAL_MARK_CYCLE: CellShotState[] = ['unknown', 'miss', 'hit', 'sunk'];

export function BattleshipApp({ onBackToLauncher, darkMode = false, onToggleDarkMode }: BattleshipAppProps) {
  const [mode, setMode] = useState<BattleshipMode>('remote');
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [playerName, setPlayerName] = useState('Spieler 1');
  const [phase, setPhase] = useState<BattleshipPhase>('SETUP');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const [myFleet, setMyFleet] = useState<PlacedShip[]>(() => placeFleetRandomly());
  const [selectedShipId, setSelectedShipId] = useState<string | null>(FLEET_SPECS[0].id);
  const [placeHorizontal, setPlaceHorizontal] = useState(true);
  const [placeHint, setPlaceHint] = useState<string | null>(null);
  const [myShotsReceived, setMyShotsReceived] = useState<Record<string, CellShotState>>({});
  const [enemyShotsMarked, setEnemyShotsMarked] = useState<Record<string, CellShotState>>({});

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
  const [startError, setStartError] = useState<string | null>(null);

  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [resultTitle, setResultTitle] = useState<string>('Spiel beendet!');
  const [resultSub, setResultSub] = useState<string>('');

  const myFleetRef = useRef(myFleet);
  myFleetRef.current = myFleet;
  const myShotsRef = useRef(myShotsReceived);
  myShotsRef.current = myShotsReceived;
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
    const check = validateRoomCode(roomCode);
    const norm = check.normalized;
    setPartnerRoomCode(null);
    setPartnerReady(false);
    if (!check.valid) {
      closeConnection();
      return;
    }
    setSyncStatus('connecting');

    const timer = window.setTimeout(() => {
      closeConnection();
      const conn = connectBattleshipRoom(
        norm,
        playerName.trim() || 'Spieler',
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
            const res = evaluateShot(myFleetRef.current, myShotsRef.current, msg.r, msg.c);
            setMyShotsReceived(res.nextShots);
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
              setResultTitle(`${partnerNameRef.current} gewinnt!`);
              setResultSub('Alle deine Schiffe wurden versenkt.');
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
            setEnemyShotsMarked((prev) => {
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
              setResultTitle(`${playerName.trim() || 'Du'} gewinnt!`);
              setResultSub('Alle Schiffe der gegnerischen Flotte wurden versenkt!');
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
      connRef.current.updatePresence(playerName.trim() || 'Spieler', myReady);
    }
  }, [playerName, myReady, mode]);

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
    const check = validateRoomCode(roomCode);
    if (!check.valid) {
      setStartError(check.error ?? 'Ungültiger Raumcode.');
      return;
    }
    if (mode === 'remote' && !(syncStatus === 'connected' && partnerRoomCode === check.normalized)) {
      setStartError(
        `Raumcode ${check.normalized} ist noch nicht mit dem 2. Gerät verbunden. Bitte auf beiden Geräten denselben Code eingeben!`,
      );
      return;
    }
    setStartError(null);
    setRoomCode(check.normalized);
    setMyFleet(placeFleetRandomly());
    setSelectedShipId(FLEET_SPECS[0].id);
    setPlaceHorizontal(true);
    setPlaceHint(null);
    setMyShotsReceived({});
    setEnemyShotsMarked({});
    setMyReady(false);
    setStatusBanner(null);
    setWaitingShotReply(false);
    setPhase('PLACING');
    playCardFlip(soundEnabled);
  };

  const handleSelectShip = (shipId: string) => {
    if (myReady) return;
    setSelectedShipId(shipId);
    setPlaceHint(null);
    const existing = myFleet.find((s) => s.id === shipId);
    if (existing) {
      setPlaceHorizontal(existing.horizontal);
    }
  };

  const handleRotateSelectedShip = () => {
    if (myReady) return;
    const nextHorizontal = !placeHorizontal;
    setPlaceHorizontal(nextHorizontal);
    setPlaceHint(null);
    if (!selectedShipId) return;
    const existing = myFleet.find((s) => s.id === selectedShipId);
    if (!existing) return;
    const rotated = rotateShipInPlace(myFleet, selectedShipId);
    if (rotated) {
      setMyFleet(rotated);
      playCardFlip(soundEnabled);
    } else {
      playGentleMiss(soundEnabled);
      setPlaceHint('Drehen direkt hier nicht möglich – tippe ein passendes Feld für das gedrehte Schiff an!');
    }
  };

  const handlePlaceCellClick = (r: number, c: number) => {
    if (myReady) return;
    const tappedShip = myFleet.find((s) => s.cells.some((cell) => cell.r === r && cell.c === c));
    if (tappedShip && tappedShip.id !== selectedShipId) {
      setSelectedShipId(tappedShip.id);
      setPlaceHorizontal(tappedShip.horizontal);
      setPlaceHint(`${tappedShip.emoji} ${tappedShip.name} ausgewählt – tippe auf ein freies Feld zum Verschieben oder drehe es!`);
      playCardFlip(soundEnabled);
      return;
    }

    const activeSpec = FLEET_SPECS.find((s) => s.id === selectedShipId) ?? FLEET_SPECS[0];
    const nextFleet = placeOrMoveShip(myFleet, activeSpec, r, c, placeHorizontal);
    if (!nextFleet) {
      playGentleMiss(soundEnabled);
      setPlaceHint(
        `${activeSpec.emoji} ${activeSpec.name} (${activeSpec.length} Felder ${placeHorizontal ? 'waagerecht' : 'senkrecht'}) passt dort nicht hin!`,
      );
      return;
    }

    setMyFleet(nextFleet);
    setPlaceHint(null);
    playCardFlip(soundEnabled);

    // Auto-advance to next unplaced ship if any
    const nextUnplaced = FLEET_SPECS.find((spec) => !nextFleet.some((s) => s.id === spec.id));
    if (nextUnplaced) {
      setSelectedShipId(nextUnplaced.id);
    }
  };

  const handleConfirmFleet = () => {
    if (myFleet.length < FLEET_SPECS.length) {
      setPlaceHint('Bitte erst alle 5 Schiffe auf deinem Meer platzieren!');
      return;
    }
    if (mode === 'remote') {
      setMyReady(true);
      setStatusBanner(`Flotte bereit! Warte auf ${partnerName}…`);
      return;
    }

    // Local 2-device mode: start right away on this tablet
    setStatusBanner(
      'Ihr spielt auf 2 Geräten im Zimmer: Sagt euch abwechselnd Felder (z. B. „B4!“) und tippt hier an!',
    );
    setPhase('PLAYING');
    playCardFlip(soundEnabled);
  };

  const handleRemoteShot = (r: number, c: number) => {
    if (phase !== 'PLAYING' || mode !== 'remote' || !isMyTurnRemote || waitingShotReply) return;
    setWaitingShotReply(true);
    setStatusBanner(`Schuss auf ${formatCoord(r, c)} unterwegs…`);
    connRef.current?.send({
      type: 'SHOT',
      senderId: connRef.current.senderId,
      r,
      c,
    });
  };

  const handleLocalMarkEnemyCell = (r: number, c: number) => {
    playCardFlip(soundEnabled);
    setEnemyShotsMarked((prev) => {
      const k = cellKey(r, c);
      const cur = prev[k] ?? 'unknown';
      const nextState = LOCAL_MARK_CYCLE[(LOCAL_MARK_CYCLE.indexOf(cur) + 1) % LOCAL_MARK_CYCLE.length];
      return { ...prev, [k]: nextState };
    });
  };

  const handleLocalOwnCellShot = (r: number, c: number) => {
    const res = evaluateShot(myFleet, myShotsReceived, r, c);
    if (res.outcome === 'already') return;
    setMyShotsReceived(res.nextShots);

    const coord = formatCoord(r, c);
    if (res.allSunk) {
      playGentleMiss(soundEnabled);
      speakGerman('Alle deine Schiffe wurden versenkt!', voiceEnabled);
      setResultTitle('Flotte versenkt!');
      setResultSub('Alle deine 5 Schiffe wurden im Raumcode-Duell versenkt.');
      setPhase('RESULT');
    } else if (res.outcome === 'sunk') {
      playSuccessFanfare(soundEnabled);
      speakGerman(`${coord}: ${res.shipName} versenkt!`, voiceEnabled);
      setStatusBanner(`🏴‍☠️ ${coord}: Dein ${res.shipName} wurde versenkt!`);
    } else if (res.outcome === 'hit') {
      playSuccessFanfare(soundEnabled);
      speakGerman(`Treffer auf ${coord}!`, voiceEnabled);
      setStatusBanner(`💥 ${coord}: Treffer auf dein ${res.shipName}!`);
    } else {
      playGentleMiss(soundEnabled);
      speakGerman(`Wasser auf ${coord}!`, voiceEnabled);
      setStatusBanner(`💦 ${coord}: Wasser! Jetzt darfst du schießen!`);
    }
  };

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
          <span className="ea-header-title">Schiffe versenken</span>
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
                  <h1 className="ea-setup-hero-title">Schiffe versenken (2 Geräte)</h1>
                  <p className="ea-setup-hero-sub">
                    Verbindet 2 Tablets oder Handys mit demselben Raumcode – lokal oder entfernt!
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
                        2 Geräte über Raumcode verbinden · Schüsse automatisch abgleichen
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
                        Lokal (2 Geräte im Zimmer)
                      </strong>
                      <span className="ea-mode-card-desc">
                        Gleicher Raumcode, ohne Internet · Mündlich ansagen &amp; antippen
                      </span>
                    </span>
                  </button>
                </div>
              </section>

              <section className="ea-setup-section" aria-label="Raumcode und Name">
                <h2 className="ea-setup-label">2. Raumcode &amp; dein Name</h2>
                <div className="ea-wie-setup-row">
                  <div className="ea-wie-field">
                    <label htmlFor="ship-room-code">Raumcode (auf beiden Geräten gleich)</label>
                    <div className="ea-wie-code-input-wrap">
                      <input
                        id="ship-room-code"
                        type="text"
                        className="ea-player-input ea-wie-code-input"
                        value={roomCode}
                        maxLength={8}
                        onChange={(e) => { setStartError(null); setPartnerRoomCode(null); setRoomCode(e.target.value.toUpperCase().slice(0, 8)); }}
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
                    <label htmlFor="ship-p1-name">Dein Name</label>
                    <input
                      id="ship-p1-name"
                      type="text"
                      className="ea-player-input"
                      value={playerName}
                      maxLength={18}
                      onChange={(e) => setPlayerName(e.target.value)}
                    />
                  </div>
                </div>

                {mode === 'remote' ? (
                  <div className={`ea-wie-lobby-status is-${!codeCheck.valid ? 'error' : isCodeMatch ? 'connected' : syncStatus}`} role="status">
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
                  onClick={startSetup}
                >
                  {mode === 'remote'
                    ? isCodeMatch
                      ? `Schiffe aufstellen mit ${partnerName}!`
                      : 'Raumcode prüfen & aufstellen'
                    : `Lokal starten (${codeCheck.checkIcons || 'Code prüfen'})`}
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'PLACING' && (
          <div className="ea-ship-place-wrap">
            <div className="ea-ship-place-card">
              <h2 className="ea-setup-label" style={{ textAlign: 'center' }}>
                {playerName}: Deine Flotte aufstellen (Raum {normCode})
              </h2>
              <p className="ea-ship-grid-sub">
                Wähle ein Schiff und tippe auf dein Meer, um es frei zu platzieren oder zu verschieben.
              </p>
              {statusBanner && <div className="ea-wie-banner">{statusBanner}</div>}
              {placeHint && (
                <div className="ea-setup-warning" role="status">
                  {placeHint}
                </div>
              )}

              <div className="ea-ship-fleet-legend" role="group" aria-label="Schiff auswählen">
                {FLEET_SPECS.map((s) => {
                  const isPlaced = myFleet.some((p) => p.id === s.id);
                  const isSelected = selectedShipId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={myReady}
                      aria-pressed={isSelected}
                      className={`ea-ship-pick-btn${isSelected ? ' is-selected' : ''}${isPlaced ? ' is-placed' : ''}`}
                      onClick={() => handleSelectShip(s.id)}
                    >
                      <span>{s.emoji}</span>
                      <span>
                        {s.name} ({s.length})
                      </span>
                      <span>{isPlaced ? '✅' : '📍'}</span>
                    </button>
                  );
                })}
              </div>

              <div className="ea-ship-place-tools">
                <button
                  type="button"
                  className="ea-pill-btn"
                  disabled={myReady}
                  onClick={handleRotateSelectedShip}
                >
                  ↻ Drehen: {placeHorizontal ? 'Waagerecht ↔️' : 'Senkrecht ↕️'}
                </button>
                <button
                  type="button"
                  className="ea-pill-btn"
                  disabled={myReady}
                  onClick={() => {
                    playCardFlip(soundEnabled);
                    setMyFleet(placeFleetRandomly());
                    setPlaceHint(null);
                  }}
                >
                  🎲 Zufällig verteilen
                </button>
                <button
                  type="button"
                  className="ea-pill-btn"
                  disabled={myReady || myFleet.length === 0}
                  onClick={() => {
                    playCardFlip(soundEnabled);
                    setMyFleet([]);
                    setSelectedShipId(FLEET_SPECS[0].id);
                    setPlaceHint('Meer geleert – tippe auf ein Feld, um deine Schiffe frei zu setzen!');
                  }}
                >
                  🗑️ Alle abräumen
                </button>
              </div>

              <SeaGrid
                title="Dein Meer (8 × 8)"
                subtitle="Tippe auf ein Feld zum Setzen · Tippe ein anderes Schiff zum Auswählen"
                fleet={myFleet}
                shots={{}}
                showShips
                interactive={!myReady}
                allowRetap
                selectedShipId={selectedShipId}
                onCellClick={handlePlaceCellClick}
              />

              <div className="ea-victory-actions">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  disabled={myReady || myFleet.length < FLEET_SPECS.length}
                  onClick={handleConfirmFleet}
                >
                  {myReady
                    ? 'Warte auf Mitspieler…'
                    : myFleet.length < FLEET_SPECS.length
                      ? `Noch ${FLEET_SPECS.length - myFleet.length} Schiff(e) platzieren`
                      : 'Flotte fertig! →'}
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'PLAYING' && (
          <div className="ea-ship-battle-wrap">
            <div className="ea-wie-topbar">
              <div className="ea-wie-status-pills">
                <span className="ea-wie-pill">
                  Code: <strong>{normCode}</strong>
                </span>
                {mode === 'remote' ? (
                  <span className={`ea-wie-pill ${isMyTurnRemote ? 'ea-wie-pill--connected' : 'ea-wie-pill--waiting'}`}>
                    {isMyTurnRemote ? '🎯 Du bist dran!' : `⏳ ${partnerName} schießt…`}
                  </span>
                ) : (
                  <span className="ea-wie-pill ea-wie-pill--connected">
                    🛋️ Lokal (2 Geräte im Zimmer)
                  </span>
                )}
              </div>
              {mode === 'local' && (
                <button
                  type="button"
                  className="ea-btn ea-btn-mint"
                  onClick={() => {
                    playVictoryFanfare(soundEnabled);
                    setResultTitle(`${playerName.trim() || 'Du'} gewinnt!`);
                    setResultSub('Alle gegnerischen Schiffe wurden im Zimmer-Duell versenkt!');
                    setPhase('RESULT');
                  }}
                >
                  🏆 Ich habe gewonnen!
                </button>
              )}
            </div>

            {statusBanner && <div className="ea-wie-banner">{statusBanner}</div>}

            <div className="ea-ship-battle-grids">
              <SeaGrid
                title={
                  mode === 'remote'
                    ? `Meer von ${partnerName} (hier schießen!)`
                    : 'Gegner-Meer (deine Schüsse markieren)'
                }
                subtitle={
                  mode === 'local'
                    ? 'Tippen zum Markieren: 💦 Wasser → 💥 Treffer → 🏴‍☠️ Versenkt'
                    : undefined
                }
                shots={enemyShotsMarked}
                showShips={false}
                interactive={mode === 'local' || (isMyTurnRemote && !waitingShotReply)}
                allowRetap={mode === 'local'}
                onCellClick={mode === 'local' ? handleLocalMarkEnemyCell : handleRemoteShot}
              />

              <SeaGrid
                title="Dein eigenes Meer"
                subtitle={
                  mode === 'local'
                    ? 'Wenn dein Mitspieler ein Feld ruft, hier antippen!'
                    : undefined
                }
                fleet={myFleet}
                shots={myShotsReceived}
                showShips
                interactive={mode === 'local'}
                onCellClick={mode === 'local' ? handleLocalOwnCellShot : undefined}
                compact={mode === 'remote'}
              />
            </div>
          </div>
        )}

        {phase === 'RESULT' && (
          <div className="ea-victory-screen">
            <div className="ea-victory-card">
              <span style={{ fontSize: '3.6rem' }} aria-hidden="true">🏆</span>
              <h1 className="ea-victory-title">{resultTitle}</h1>
              <p className="ea-victory-subtitle">{resultSub}</p>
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
