import { useMemo, useState } from 'react';
import { ELEPHANT_COLOR_META } from '../data/cards';
import type {
  BoardLength,
  ElephantColor,
  GameMode,
  GameSettings,
  Player,
  TimerOption,
} from '../types/game';
import { MiniElephant } from './GameBoard';

export interface SetupScreenProps {
  initialSettings: GameSettings;
  initialPlayers: Player[];
  onStartGame: (settings: GameSettings, players: Player[]) => void;
}

const DEFAULT_NAMES = ['Lina', 'Ben', 'Mia', 'Leo'];
const ALL_ELEPHANT_COLORS: ElephantColor[] = ['blue', 'coral', 'sun', 'mint'];

const MODE_OPTIONS: Array<{
  value: GameMode;
  title: string;
  desc: string;
  colors: ElephantColor[];
}> = [
  {
    value: 'teams',
    title: '2 Teams',
    desc: 'Original · 2 Elefanten',
    colors: ['blue', 'coral'],
  },
  {
    value: 'individual',
    title: 'Jeder-gegen-Jeden',
    desc: 'Bis 4 eigene Elefanten',
    colors: ['blue', 'coral', 'sun', 'mint'],
  },
  {
    value: 'cooperative',
    title: 'Kooperativ',
    desc: '1 gemeinsamer Elefant',
    colors: ['mint'],
  },
];

const LENGTH_OPTIONS: Array<{ value: BoardLength; label: string }> = [
  { value: 'short', label: 'Kurz (12)' },
  { value: 'medium', label: 'Mittel (16)' },
  { value: 'long', label: 'Lang (24)' },
];

const TIMER_OPTIONS: Array<{ value: TimerOption; label: string }> = [
  { value: 0, label: 'Aus' },
  { value: 60, label: '60 s' },
  { value: 90, label: '90 s' },
  { value: 120, label: '120 s' },
];

export function SetupScreen({
  initialSettings,
  initialPlayers,
  onStartGame,
}: SetupScreenProps) {
  const [settings, setSettings] = useState<GameSettings>(initialSettings);
  const [players, setPlayers] = useState<Player[]>(() => {
    const base = initialPlayers.slice(0, 4);
    if (base.length >= 2) return base;
    const needed = 2 - base.length;
    const extras: Player[] = Array.from({ length: needed }, (_, idx) => {
      const slot = base.length + idx;
      return {
        id: `player-${slot + 1}`,
        name: DEFAULT_NAMES[slot] ?? `Spieler ${slot + 1}`,
        teamId: slot % 2 === 0 ? 'team-1' : 'team-2',
        elephantColor: ALL_ELEPHANT_COLORS[slot % ALL_ELEPHANT_COLORS.length],
      };
    });
    return [...base, ...extras];
  });
  const [teamNotice, setTeamNotice] = useState<string | null>(null);

  // Preserve team IDs from initialPlayers when available
  const [teamOneId, teamTwoId] = useMemo(() => {
    const unique = Array.from(new Set(initialPlayers.map((p) => p.teamId).filter(Boolean)));
    const first = unique[0] ?? 'team-1';
    const second = unique[1] ?? (first === 'team-2' ? 'team-1' : 'team-2');
    return [first, second] as const;
  }, [initialPlayers]);

  const handlePlayerCountChange = (targetCount: number) => {
    setTeamNotice(null);
    setPlayers((prev) => {
      if (targetCount === prev.length) return prev;
      if (targetCount < prev.length) {
        const sliced = prev.slice(0, targetCount);
        const team1Count = sliced.filter((p) => p.teamId === teamOneId).length;
        const team2Count = sliced.filter((p) => p.teamId === teamTwoId).length;
        if (team1Count === 0 || team2Count === 0) {
          return sliced.map((p, idx) => ({
            ...p,
            teamId: idx % 2 === 0 ? teamOneId : teamTwoId,
          }));
        }
        return sliced;
      }

      const next = [...prev];
      while (next.length < targetCount) {
        const idx = next.length;
        const usedNames = new Set(next.map((p) => p.name.trim().toLowerCase()));
        const suggestedName =
          DEFAULT_NAMES.find((n) => !usedNames.has(n.toLowerCase())) ?? `Spieler ${idx + 1}`;
        const usedColors = new Set(next.map((p) => p.elephantColor));
        const suggestedColor =
          ALL_ELEPHANT_COLORS.find((c) => !usedColors.has(c)) ??
          ALL_ELEPHANT_COLORS[idx % ALL_ELEPHANT_COLORS.length];
        const team1Count = next.filter((p) => p.teamId === teamOneId).length;
        const team2Count = next.filter((p) => p.teamId === teamTwoId).length;

        next.push({
          id: `player-${idx + 1}-${Date.now()}`,
          name: suggestedName,
          teamId: team1Count <= team2Count ? teamOneId : teamTwoId,
          elephantColor: suggestedColor,
        });
      }
      return next;
    });
  };

  const handleNameChange = (playerId: string, name: string) => {
    setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, name } : p)));
  };

  const handleTeamChange = (playerId: string, nextTeamId: string) => {
    setPlayers((prev) => {
      const updated = prev.map((p) => (p.id === playerId ? { ...p, teamId: nextTeamId } : p));
      const hasTeam1 = updated.some((p) => p.teamId === teamOneId);
      const hasTeam2 = updated.some((p) => p.teamId === teamTwoId);
      if (!hasTeam1 || !hasTeam2) {
        setTeamNotice('Jedes Team braucht mindestens 1 Spieler.');
        return prev;
      }
      setTeamNotice(null);
      return updated;
    });
  };

  const handleColorChange = (playerId: string, color: ElephantColor) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, elephantColor: color } : p)),
    );
  };

  const handleStart = () => {
    let cleaned = players.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `Spieler ${idx + 1}`,
    }));

    if (settings.mode === 'teams') {
      const hasTeam1 = cleaned.some((p) => p.teamId === teamOneId);
      const hasTeam2 = cleaned.some((p) => p.teamId === teamTwoId);
      if (!hasTeam1 || !hasTeam2) {
        cleaned = cleaned.map((p, idx) => ({
          ...p,
          teamId: idx % 2 === 0 ? teamOneId : teamTwoId,
        }));
      }
    }

    onStartGame(settings, cleaned);
  };

  return (
    <div className="ea-setup">
      <div className="ea-setup-card">
        <div className="ea-setup-hero">
          <div className="ea-setup-hero-art">
            <MiniElephant color="sun" size={82} />
          </div>
          <div>
            <h1 className="ea-setup-hero-title">Auf zum Badesee!</h1>
            <p className="ea-setup-hero-sub">
              Wählt euren Modus, gebt die Namen ein und schon stampfen die Elefanten los!
            </p>
          </div>
        </div>

        {/* Mode selection */}
        <section className="ea-setup-section" aria-label="Spielmodus">
          <h2 className="ea-setup-label">1. Spielmodus wählen</h2>
          <div className="ea-setup-modes">
            {MODE_OPTIONS.map((opt) => {
              const selected = settings.mode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={`ea-mode-card${selected ? ' is-selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => {
                    setTeamNotice(null);
                    setSettings((prev) => ({ ...prev, mode: opt.value }));
                  }}
                >
                  <span className="ea-mode-card-icon" aria-hidden="true">
                    {opt.colors.slice(0, 3).map((c) => (
                      <MiniElephant key={c} color={c} size={opt.colors.length > 2 ? 28 : 34} />
                    ))}
                  </span>
                  <span>
                    <span className="ea-mode-card-title" style={{ display: 'block' }}>
                      {opt.title}
                    </span>
                    <span className="ea-mode-card-desc" style={{ display: 'block' }}>
                      {opt.desc}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Players */}
        <section className="ea-setup-section" aria-label="Spieler">
          <div className="ea-setup-row-head">
            <h2 className="ea-setup-label">2. Wer spielt mit?</h2>
            <div className="ea-pill-group" role="group" aria-label="Spieleranzahl">
              {[2, 3, 4].map((count) => {
                const selected = players.length === count;
                return (
                  <button
                    key={count}
                    type="button"
                    className={`ea-pill-btn${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => handlePlayerCountChange(count)}
                  >
                    {count} Spieler
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ea-players-list">
            {players.map((player, idx) => {
              const isTeam1 = player.teamId === teamOneId;
              const displayColor: ElephantColor =
                settings.mode === 'teams'
                  ? isTeam1
                    ? 'blue'
                    : 'coral'
                  : settings.mode === 'cooperative'
                    ? 'mint'
                    : player.elephantColor;

              return (
                <div key={player.id} className="ea-player-row">
                  <div
                    className="ea-player-avatar"
                    style={{
                      backgroundColor: ELEPHANT_COLOR_META[displayColor].lightHex,
                      borderColor: ELEPHANT_COLOR_META[displayColor].hex,
                    }}
                  >
                    <MiniElephant color={displayColor} size={36} />
                  </div>

                  <input
                    type="text"
                    className="ea-player-input"
                    value={player.name}
                    onChange={(e) => handleNameChange(player.id, e.target.value)}
                    placeholder={`Spieler ${idx + 1}`}
                    maxLength={18}
                    aria-label={`Name von Spieler ${idx + 1}`}
                  />

                  {settings.mode === 'teams' && (
                    <div className="ea-team-toggle" role="group" aria-label={`Team für ${player.name || `Spieler ${idx + 1}`}`}>
                      <button
                        type="button"
                        className={`ea-team-btn is-team-1${isTeam1 ? ' is-selected' : ''}`}
                        aria-pressed={isTeam1}
                        onClick={() => handleTeamChange(player.id, teamOneId)}
                      >
                        Team 1
                      </button>
                      <button
                        type="button"
                        className={`ea-team-btn is-team-2${!isTeam1 ? ' is-selected' : ''}`}
                        aria-pressed={!isTeam1}
                        onClick={() => handleTeamChange(player.id, teamTwoId)}
                      >
                        Team 2
                      </button>
                    </div>
                  )}

                  {settings.mode === 'individual' && (
                    <div className="ea-color-swatches" role="group" aria-label={`Elefantenfarbe für ${player.name || `Spieler ${idx + 1}`}`}>
                      {ALL_ELEPHANT_COLORS.map((color) => {
                        const selected = player.elephantColor === color;
                        const meta = ELEPHANT_COLOR_META[color];
                        return (
                          <button
                            key={color}
                            type="button"
                            className={`ea-color-btn${selected ? ' is-selected' : ''}`}
                            style={{ backgroundColor: meta.hex }}
                            aria-label={`Farbe ${meta.name}`}
                            aria-pressed={selected}
                            onClick={() => handleColorChange(player.id, color)}
                          >
                            {selected ? '✓' : ''}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {settings.mode === 'cooperative' && (
                    <span className="ea-coop-tag">Gemeinsames Team</span>
                  )}
                </div>
              );
            })}
          </div>

          {teamNotice && (
            <p className="ea-setup-warning" role="status">
              {teamNotice}
            </p>
          )}
        </section>

        {/* Board Length & Timer */}
        <div className="ea-setup-options-grid">
          <section className="ea-setup-section" aria-label="Spielfeld-Länge">
            <h2 className="ea-setup-label">3. Weg bis zum Badesee</h2>
            <div className="ea-pill-group">
              {LENGTH_OPTIONS.map((opt) => {
                const selected = settings.boardLength === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={`ea-pill-btn${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => setSettings((prev) => ({ ...prev, boardLength: opt.value }))}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="ea-setup-section" aria-label="Timer">
            <h2 className="ea-setup-label">4. Sanduhr (optional)</h2>
            <div className="ea-pill-group">
              {TIMER_OPTIONS.map((opt) => {
                const selected = settings.timerSeconds === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={`ea-pill-btn${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => setSettings((prev) => ({ ...prev, timerSeconds: opt.value }))}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Audio & Voice */}
        <section className="ea-setup-section" aria-label="Ton und Vorlesen">
          <h2 className="ea-setup-label">5. Ton &amp; Vorlesen</h2>
          <div className="ea-audio-toggles">
            <button
              type="button"
              className={`ea-toggle-pill${settings.soundEnabled ? ' is-on' : ''}`}
              aria-pressed={settings.soundEnabled}
              onClick={() =>
                setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
            >
              <span aria-hidden="true">{settings.soundEnabled ? '♪' : '🔇'}</span>
              <span>Sound {settings.soundEnabled ? 'an' : 'aus'}</span>
            </button>
            <button
              type="button"
              className={`ea-toggle-pill${settings.voiceEnabled ? ' is-on' : ''}`}
              aria-pressed={settings.voiceEnabled}
              onClick={() =>
                setSettings((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))
              }
            >
              <span aria-hidden="true">{settings.voiceEnabled ? '💬' : '—'}</span>
              <span>Vorlese-Stimme {settings.voiceEnabled ? 'an' : 'aus'}</span>
            </button>
          </div>
        </section>

        <div className="ea-setup-submit">
          <button type="button" className="ea-btn ea-btn-primary" onClick={handleStart}>
            Spiel starten!
          </button>
        </div>
      </div>
    </div>
  );
}
