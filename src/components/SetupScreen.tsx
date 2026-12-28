import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { BOARD_THEMES, DEFAULT_BOARD_THEME } from '../data/boards';
import { ELEPHANT_COLOR_META } from '../data/cards';
import {
  DEFAULT_INDIVIDUAL_FIGURES,
  FIGURES,
  FIGURE_META_MAP,
} from '../data/figures';
import type {
  AdultTimerOption,
  BoardLength,
  BoardTheme,
  ElephantColor,
  FigureType,
  GameMode,
  GameSettings,
  Player,
  PlayerAgeGroup,
  TimerOption,
} from '../types/game';
import { BoardPreview } from './boards/BoardScenery';
import { FigureAvatar } from './GameFigures';

export interface SetupScreenProps {
  initialSettings: GameSettings;
  initialPlayers: Player[];
  onStartGame: (settings: GameSettings, players: Player[]) => void;
}

type PickerTarget =
  | null
  | {
      kind: 'player';
      playerId: string;
      label: string;
      color: ElephantColor;
      selected: FigureType;
    }
  | {
      kind: 'team';
      teamKey: 'team-1' | 'team-2';
      label: string;
      color: ElephantColor;
      selected: FigureType;
    }
  | {
      kind: 'coop';
      label: string;
      color: ElephantColor;
      selected: FigureType;
    };

const MAX_PLAYERS = 10;
const MIN_PLAYERS = 2;
const DEFAULT_NAMES = ['Lina', 'Ramon', 'Mia', 'Ben', 'Emma', 'Noah', 'Hannah', 'Leon', 'Ella', 'Finn'];
const ALL_ELEPHANT_COLORS: ElephantColor[] = [
  'blue',
  'coral',
  'sun',
  'mint',
  'purple',
  'orange',
  'pink',
  'teal',
  'lime',
  'indigo',
];
const DEFAULT_TEAM_FIGURES: { 'team-1': FigureType; 'team-2': FigureType } = {
  'team-1': 'elephant',
  'team-2': 'elephant',
};

const ANIMAL_FIGURES = FIGURES.filter((fig) => fig.category === 'animals');
const POKEMON_FIGURES = FIGURES.filter((fig) => fig.category === 'pokemon');
const DISNEY_FIGURES = FIGURES.filter((fig) => fig.category === 'disney');
const MINECRAFT_FIGURES = FIGURES.filter((fig) => fig.category === 'minecraft');
const DINO_FIGURES = FIGURES.filter((fig) => fig.category === 'dinos');
const KPOP_FIGURES = FIGURES.filter((fig) => fig.category === 'kpop');
const RACER_FIGURES = FIGURES.filter((fig) => fig.category === 'racers');
const KARLS_FIGURES = FIGURES.filter((fig) => fig.category === 'karls');
const FANTASY_FIGURES = FIGURES.filter((fig) => fig.category === 'fantasy');

const FIGURE_SECTIONS = [
  { id: 'animals', title: 'Tiere', figures: ANIMAL_FIGURES },
  { id: 'pokemon', title: 'Pokémon', figures: POKEMON_FIGURES },
  { id: 'disney', title: 'Disney', figures: DISNEY_FIGURES },
  { id: 'minecraft', title: 'Minecraft', figures: MINECRAFT_FIGURES },
  { id: 'dinos', title: 'Dinosaurier', figures: DINO_FIGURES },
  { id: 'kpop', title: 'KPop Hunter', figures: KPOP_FIGURES },
  { id: 'racers', title: 'Rennflitzer', figures: RACER_FIGURES },
  { id: 'karls', title: 'Karls Bande', figures: KARLS_FIGURES },
  { id: 'fantasy', title: 'Fantasie', figures: FANTASY_FIGURES },
] as const;

const MODE_OPTIONS: Array<{
  value: GameMode;
  title: string;
  desc: string;
  previews: Array<{ figure: FigureType; color: ElephantColor }>;
}> = [
  {
    value: 'teams',
    title: '2 Teams',
    desc: 'Original · 2 Spielfiguren',
    previews: [
      { figure: 'elephant', color: 'blue' },
      { figure: 'unicorn', color: 'coral' },
    ],
  },
  {
    value: 'individual',
    title: 'Jeder-gegen-Jeden',
    desc: 'Bis 4 eigene Figuren',
    previews: [
      { figure: 'elephant', color: 'blue' },
      { figure: 'unicorn', color: 'coral' },
      { figure: 'gingerbread-man', color: 'sun' },
    ],
  },
  {
    value: 'cooperative',
    title: 'Kooperativ',
    desc: '1 gemeinsame Figur',
    previews: [{ figure: 'frog', color: 'mint' }],
  },
  {
    value: 'one-vs-all',
    title: 'Einer gegen alle',
    desc: '1 macht vor · alle raten',
    previews: [
      { figure: 'lion', color: 'sun' },
      { figure: 'pikachu', color: 'coral' },
      { figure: 'elsa', color: 'blue' },
    ],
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

const ADULT_TIMER_OPTIONS: Array<{ value: AdultTimerOption; label: string }> = [
  { value: 20, label: '20 s' },
  { value: 30, label: '30 s' },
  { value: 45, label: '45 s' },
];

function pickUnusedFigure(used: Set<FigureType>, slotIndex: number): FigureType {
  return (
    DEFAULT_INDIVIDUAL_FIGURES.find((f) => !used.has(f)) ??
    FIGURES.find((f) => !used.has(f.id))?.id ??
    DEFAULT_INDIVIDUAL_FIGURES[slotIndex % DEFAULT_INDIVIDUAL_FIGURES.length] ??
    'elephant'
  );
}

export function SetupScreen({
  initialSettings,
  initialPlayers,
  onStartGame,
}: SetupScreenProps) {
  const [settings, setSettings] = useState<GameSettings>(() => ({
    ...initialSettings,
    adultTimerSeconds: initialSettings.adultTimerSeconds ?? 30,
    teamFigures: initialSettings.teamFigures ?? { ...DEFAULT_TEAM_FIGURES },
    coopFigure: initialSettings.coopFigure ?? 'elephant',
    boardTheme: initialSettings.boardTheme ?? DEFAULT_BOARD_THEME,
  }));
  const [players, setPlayers] = useState<Player[]>(() => {
    const used = new Set<FigureType>();
    const base = initialPlayers.slice(0, MAX_PLAYERS).map((player, idx) => {
      const fig = player.figure ?? pickUnusedFigure(used, idx);
      used.add(fig);
      return { ...player, figure: fig, ageGroup: player.ageGroup ?? 'child' };
    });
    if (base.length >= 2) return base;
    const needed = 2 - base.length;
    const extras: Player[] = Array.from({ length: needed }, (_, idx) => {
      const slot = base.length + idx;
      const fig = pickUnusedFigure(used, slot);
      used.add(fig);
      return {
        id: `player-${slot + 1}`,
        name: DEFAULT_NAMES[slot] ?? `Spieler ${slot + 1}`,
        teamId: slot % 2 === 0 ? 'team-1' : 'team-2',
        elephantColor: ALL_ELEPHANT_COLORS[slot % ALL_ELEPHANT_COLORS.length],
        figure: fig,
        ageGroup: 'child',
      };
    });
    return [...base, ...extras];
  });
  const [teamNotice, setTeamNotice] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);
  const [figureFilter, setFigureFilter] = useState<string>('all');

  useEffect(() => {
    if (!pickerTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickerTarget(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pickerTarget]);

  const teamFigures = settings.teamFigures ?? DEFAULT_TEAM_FIGURES;
  const coopFigure: FigureType = settings.coopFigure ?? 'elephant';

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
        const usedFigures = new Set(next.map((p) => p.figure ?? 'elephant'));
        const suggestedFigure = pickUnusedFigure(usedFigures, idx);
        const team1Count = next.filter((p) => p.teamId === teamOneId).length;
        const team2Count = next.filter((p) => p.teamId === teamTwoId).length;

        next.push({
          id: `player-${idx + 1}-${Date.now()}`,
          name: suggestedName,
          teamId: team1Count <= team2Count ? teamOneId : teamTwoId,
          elephantColor: suggestedColor,
          figure: suggestedFigure,
          ageGroup: 'child',
        });
      }
      return next;
    });
  };

  const handleNameChange = (playerId: string, name: string) => {
    setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, name } : p)));
  };

  const handleAgeGroupChange = (playerId: string, ageGroup: PlayerAgeGroup) => {
    setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, ageGroup } : p)));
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

  const handleSelectFigure = (figure: FigureType) => {
    if (!pickerTarget) return;
    if (pickerTarget.kind === 'player') {
      setPlayers((prev) =>
        prev.map((p) => (p.id === pickerTarget.playerId ? { ...p, figure } : p)),
      );
    } else if (pickerTarget.kind === 'team') {
      setSettings((prev) => ({
        ...prev,
        teamFigures: {
          ...(prev.teamFigures ?? DEFAULT_TEAM_FIGURES),
          [pickerTarget.teamKey]: figure,
        },
      }));
    } else {
      setSettings((prev) => ({ ...prev, coopFigure: figure }));
    }
    setPickerTarget(null);
  };

  const handleStart = () => {
    let cleaned = players.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `Spieler ${idx + 1}`,
      figure: p.figure ?? 'elephant',
      ageGroup: p.ageGroup ?? 'child',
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

    const presenterId = cleaned.some((p) => p.id === settings.presenterPlayerId)
      ? settings.presenterPlayerId
      : cleaned[0]?.id;

    onStartGame(
      {
        ...settings,
        adultTimerSeconds: settings.adultTimerSeconds ?? 30,
        boardTheme: settings.boardTheme ?? DEFAULT_BOARD_THEME,
        teamFigures,
        coopFigure,
        ...(settings.mode === 'one-vs-all' ? { presenterPlayerId: presenterId } : {}),
      },
      cleaned,
    );
  };

  return (
    <div className="ea-setup">
      <div className="ea-setup-card">
        <div className="ea-setup-hero">
          <div className="ea-setup-hero-art">
            <FigureAvatar figure="unicorn" color="coral" size={82} />
          </div>
          <div>
            <h1 className="ea-setup-hero-title">Fantasie-Activity</h1>
            <p className="ea-setup-hero-sub">
              Wählt euer Spielbrett, eure Lieblingsfiguren und schon beginnt die Reise!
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
                    {opt.previews.map((preview, idx) => (
                      <FigureAvatar
                        key={`${preview.figure}-${preview.color}-${idx}`}
                        figure={preview.figure}
                        color={preview.color}
                        size={opt.previews.length > 2 ? 28 : 34}
                      />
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
            <div className="ea-player-stepper" role="group" aria-label="Spieleranzahl">
              <button
                type="button"
                className="ea-stepper-btn"
                aria-label="Ein Spieler weniger"
                disabled={players.length <= MIN_PLAYERS}
                onClick={() => handlePlayerCountChange(Math.max(MIN_PLAYERS, players.length - 1))}
              >
                −
              </button>
              <span className="ea-stepper-value" aria-live="polite">
                {players.length} Spieler
              </span>
              <button
                type="button"
                className="ea-stepper-btn"
                aria-label="Ein Spieler mehr"
                disabled={players.length >= MAX_PLAYERS}
                onClick={() => handlePlayerCountChange(Math.min(MAX_PLAYERS, players.length + 1))}
              >
                +
              </button>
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
              const playerFigure: FigureType = player.figure ?? 'elephant';
              const displayFigure: FigureType =
                settings.mode === 'teams'
                  ? isTeam1
                    ? teamFigures['team-1']
                    : teamFigures['team-2']
                  : settings.mode === 'cooperative'
                    ? coopFigure
                    : playerFigure;
              const playerLabel = player.name.trim() || `Spieler ${idx + 1}`;

              const activePresenterId =
                players.some((p) => p.id === settings.presenterPlayerId)
                  ? settings.presenterPlayerId
                  : players[0]?.id;
              const isPresenter = player.id === activePresenterId;

              return (
                <div key={player.id} className="ea-player-row">
                  {settings.mode === 'individual' || settings.mode === 'one-vs-all' ? (
                    <button
                      type="button"
                      className="ea-figure-trigger"
                      style={{
                        backgroundColor: ELEPHANT_COLOR_META[displayColor].lightHex,
                        borderColor: ELEPHANT_COLOR_META[displayColor].hex,
                      }}
                      aria-label={`Figur wählen für ${playerLabel} (aktuell: ${FIGURE_META_MAP[playerFigure].name})`}
                      onClick={() =>
                        setPickerTarget({
                          kind: 'player',
                          playerId: player.id,
                          label: playerLabel,
                          color: player.elephantColor,
                          selected: playerFigure,
                        })
                      }
                    >
                      <FigureAvatar figure={playerFigure} color={player.elephantColor} size={40} />
                      <span className="ea-figure-trigger-badge">
                        {FIGURE_META_MAP[playerFigure].name}
                      </span>
                    </button>
                  ) : (
                    <div
                      className="ea-player-avatar"
                      style={{
                        backgroundColor: ELEPHANT_COLOR_META[displayColor].lightHex,
                        borderColor: ELEPHANT_COLOR_META[displayColor].hex,
                      }}
                    >
                      <FigureAvatar figure={displayFigure} color={displayColor} size={36} />
                    </div>
                  )}

                  <input
                    type="text"
                    className="ea-player-input"
                    value={player.name}
                    onChange={(e) => handleNameChange(player.id, e.target.value)}
                    placeholder={`Spieler ${idx + 1}`}
                    maxLength={18}
                    aria-label={`Name von Spieler ${idx + 1}`}
                  />

                  <div className="ea-age-toggle" role="group" aria-label={`Rolle für ${playerLabel}`}>
                    <button
                      type="button"
                      className={`ea-age-btn${player.ageGroup !== 'adult' ? ' is-selected' : ''}`}
                      aria-pressed={player.ageGroup !== 'adult'}
                      onClick={() => handleAgeGroupChange(player.id, 'child')}
                    >
                      Kind
                    </button>
                    <button
                      type="button"
                      className={`ea-age-btn is-adult${player.ageGroup === 'adult' ? ' is-selected' : ''}`}
                      aria-pressed={player.ageGroup === 'adult'}
                      onClick={() => handleAgeGroupChange(player.id, 'adult')}
                    >
                      Erwachsener
                    </button>
                  </div>

                  {settings.mode === 'teams' && (
                    <div className="ea-team-toggle" role="group" aria-label={`Team für ${playerLabel}`}>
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

                  {(settings.mode === 'individual' || settings.mode === 'one-vs-all') && (
                    <div className="ea-color-swatches" role="group" aria-label={`Farbe für ${playerLabel}`}>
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

                  {settings.mode === 'one-vs-all' && (
                    <button
                      type="button"
                      className={`ea-presenter-btn${isPresenter ? ' is-selected' : ''}`}
                      aria-pressed={isPresenter}
                      onClick={() =>
                        setSettings((prev) => ({ ...prev, presenterPlayerId: player.id }))
                      }
                    >
                      {isPresenter ? 'Macht vor ★' : 'Rät mit'}
                    </button>
                  )}

                  {settings.mode === 'cooperative' && (
                    <span className="ea-coop-tag">Gemeinsames Team</span>
                  )}
                </div>
              );
            })}
          </div>

          {settings.mode === 'teams' && (
            <div className="ea-team-figures-bar" role="group" aria-label="Spielfiguren der Teams">
              {(['team-1', 'team-2'] as const).map((teamKey) => {
                const isTeam1 = teamKey === 'team-1';
                const teamColor: ElephantColor = isTeam1 ? 'blue' : 'coral';
                const teamLabel = isTeam1 ? 'Team 1' : 'Team 2';
                const teamFig = teamFigures[teamKey];
                const meta = ELEPHANT_COLOR_META[teamColor];
                return (
                  <button
                    key={teamKey}
                    type="button"
                    className="ea-team-figure-btn"
                    style={{
                      backgroundColor: meta.lightHex,
                      borderColor: meta.hex,
                    }}
                    onClick={() =>
                      setPickerTarget({
                        kind: 'team',
                        teamKey,
                        label: teamLabel,
                        color: teamColor,
                        selected: teamFig,
                      })
                    }
                  >
                    <FigureAvatar figure={teamFig} color={teamColor} size={38} />
                    <span className="ea-team-figure-meta">
                      <span className="ea-team-figure-name">
                        {teamLabel}: {FIGURE_META_MAP[teamFig].name}
                      </span>
                      <span className="ea-team-figure-action">Ändern</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {settings.mode === 'cooperative' && (
            <div className="ea-team-figures-bar is-coop" role="group" aria-label="Gemeinsame Spielfigur">
              <button
                type="button"
                className="ea-team-figure-btn"
                style={{
                  backgroundColor: ELEPHANT_COLOR_META.mint.lightHex,
                  borderColor: ELEPHANT_COLOR_META.mint.hex,
                }}
                onClick={() =>
                  setPickerTarget({
                    kind: 'coop',
                    label: 'euer gemeinsames Team',
                    color: 'mint',
                    selected: coopFigure,
                  })
                }
              >
                <FigureAvatar figure={coopFigure} color="mint" size={40} />
                <span className="ea-team-figure-meta">
                  <span className="ea-team-figure-name">
                    Unsere Figur: {FIGURE_META_MAP[coopFigure].name}
                  </span>
                  <span className="ea-team-figure-action">Ändern</span>
                </span>
              </button>
            </div>
          )}

          {settings.mode === 'one-vs-all' && (
            <p className="ea-setup-hint">
              <strong>
                {(
                  players.find((p) => p.id === settings.presenterPlayerId) ?? players[0]
                )?.name.trim() || 'Spieler 1'}
              </strong>{' '}
              macht nacheinander alle Aktivitäten vor – alle anderen raten! Wird erraten, rücken
              Erklärer und Rater vor.
            </p>
          )}

          {teamNotice && (
            <p className="ea-setup-warning" role="status">
              {teamNotice}
            </p>
          )}
        </section>

        {/* Board theme selection */}
        <section className="ea-setup-section" aria-label="Spielbrett wählen">
          <h2 className="ea-setup-label">3. Spielbrett wählen</h2>
          <div className="ea-board-theme-grid" role="radiogroup" aria-label="Spielbrett">
            {BOARD_THEMES.map((theme) => {
              const selected = (settings.boardTheme ?? DEFAULT_BOARD_THEME) === theme.id;
              const tagClass =
                theme.tag === 'Klassik'
                  ? 'classic'
                  : theme.tag === 'Pokémon'
                    ? 'pokemon'
                    : theme.tag === 'Fantasie'
                      ? 'fantasy'
                      : 'disney';
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`ea-board-theme-card${selected ? ' is-selected' : ''}`}
                  style={{ '--theme-accent': theme.startBorder } as CSSProperties}
                  onClick={() =>
                    setSettings((prev) => ({ ...prev, boardTheme: theme.id as BoardTheme }))
                  }
                >
                  <span className="ea-board-theme-preview">
                    <BoardPreview theme={theme.id} />
                    {selected && (
                      <span className="ea-board-theme-check" aria-hidden="true">
                        ✓
                      </span>
                    )}
                  </span>
                  <span className={`ea-board-theme-tag ea-board-theme-tag--${tagClass}`}>{theme.tag}</span>
                  <span className="ea-board-theme-name">{theme.name}</span>
                  <span className="ea-board-theme-desc">{theme.description}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Board Length & Timer */}
        <div className="ea-setup-options-grid">
          <section className="ea-setup-section" aria-label="Spielfeld-Länge">
            <h2 className="ea-setup-label">4. Weg-Länge</h2>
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

          <section className="ea-setup-section" aria-label="Zeitvorgaben">
            <h2 className="ea-setup-label">5. Zeitvorgaben</h2>
            <div className="ea-timer-group">
              <span className="ea-timer-sublabel">Kinder</span>
              <div className="ea-pill-group" role="group" aria-label="Zeitvorgabe für Kinder">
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
            </div>

            <div className="ea-timer-group">
              <span className="ea-timer-sublabel">Erwachsene (schneller!)</span>
              <div className="ea-pill-group" role="group" aria-label="Zeitvorgabe für Erwachsene">
                {ADULT_TIMER_OPTIONS.map((opt) => {
                  const selected = (settings.adultTimerSeconds ?? 30) === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`ea-pill-btn ea-pill-btn--adult${selected ? ' is-selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() =>
                        setSettings((prev) => ({ ...prev, adultTimerSeconds: opt.value }))
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="ea-timer-hint">
              Erwachsene sehen vor jeder Aufgabe ihr Zeitlimit – läuft es ab, zählt die Karte als
              nicht erraten.
            </p>
          </section>
        </div>

        {/* Audio & Voice */}
        <section className="ea-setup-section" aria-label="Ton und Vorlesen">
          <h2 className="ea-setup-label">6. Ton &amp; Vorlesen</h2>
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

      {pickerTarget && (
        <div
          className="ea-figure-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ea-figure-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPickerTarget(null);
          }}
        >
          <div className="ea-figure-modal">
            <div className="ea-figure-modal-head">
              <h3 id="ea-figure-modal-title" className="ea-figure-modal-title">
                Figur wählen für {pickerTarget.label}
              </h3>
              <button
                type="button"
                className="ea-figure-modal-close"
                onClick={() => setPickerTarget(null)}
                aria-label="Figurenauswahl schließen"
              >
                ×
              </button>
            </div>

            <div className="ea-figure-tabs" role="tablist" aria-label="Figuren-Kategorien">
              <button
                type="button"
                role="tab"
                aria-selected={figureFilter === 'all'}
                className={`ea-figure-tab${figureFilter === 'all' ? ' is-selected' : ''}`}
                onClick={() => setFigureFilter('all')}
              >
                Alle ({FIGURES.length})
              </button>
              {FIGURE_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  role="tab"
                  aria-selected={figureFilter === sec.id}
                  className={`ea-figure-tab${figureFilter === sec.id ? ' is-selected' : ''}`}
                  onClick={() => setFigureFilter(sec.id)}
                >
                  {sec.title}
                </button>
              ))}
            </div>

            {FIGURE_SECTIONS.filter((s) => figureFilter === 'all' || s.id === figureFilter).map((section) => (
              <div key={section.id} className="ea-figure-section">
                <h4 className="ea-figure-section-title">{section.title}</h4>
                <div className="ea-figure-grid">
                  {section.figures.map((fig) => {
                    const isSelected = pickerTarget.selected === fig.id;
                    return (
                      <button
                        key={fig.id}
                        type="button"
                        className={`ea-figure-option${isSelected ? ' is-selected' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectFigure(fig.id)}
                      >
                        <FigureAvatar figure={fig.id} color={pickerTarget.color} size={58} />
                        <span className="ea-figure-option-name">{fig.name}</span>
                        <span className="ea-figure-option-desc">{fig.description}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
