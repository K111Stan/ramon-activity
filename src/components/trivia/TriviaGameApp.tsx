import { useCallback, useEffect, useReducer, useRef, useState, type CSSProperties } from 'react';
import { ELEPHANT_COLOR_META } from '../../data/cards';
import { DEFAULT_INDIVIDUAL_FIGURES, FIGURE_META_MAP, FIGURES } from '../../data/figures';
import {
  TRIVIA_AGE_LABELS,
  TRIVIA_AGE_ORDER,
  TRIVIA_CATEGORIES,
  TRIVIA_CATEGORY_MAP,
  type TriviaCategoryId,
} from '../../data/triviaQuestions';
import {
  createInitialTriviaState,
  triviaReducer,
  WHEEL_SLOTS,
  type TriviaPlayer,
  type WheelSlot,
} from '../../engine/triviaReducer';
import type { ElephantColor, FigureType } from '../../types/game';
import {
  playCardFlip,
  playGentleMiss,
  playSuccessFanfare,
  playVictoryFanfare,
  speakGerman,
  stopSpeech,
} from '../../utils/audio';
import { FigureAvatar } from '../GameFigures';

const ALL_COLORS: ElephantColor[] = [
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

const DEFAULT_NAMES = ['Lina', 'Ramon', 'Mia', 'Ben', 'Emma', 'Noah', 'Hannah', 'Leon', 'Ella', 'Finn'];

const FIGURE_TABS = [
  { id: 'all', title: `Alle (${FIGURES.length})` },
  { id: 'animals', title: 'Tiere' },
  { id: 'pokemon', title: 'Pokémon' },
  { id: 'disney', title: 'Disney' },
  { id: 'minecraft', title: 'Minecraft' },
  { id: 'dinos', title: 'Dinos' },
  { id: 'kpop', title: 'KPop' },
  { id: 'racers', title: 'Flitzer' },
  { id: 'karls', title: 'Karls Bande' },
  { id: 'fantasy', title: 'Fantasie' },
] as const;

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function wedgePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const a = polar(cx, cy, r, startDeg);
  const b = polar(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)} Z`;
}

function PlayerPie({ wedges, size = 44 }: { wedges: TriviaCategoryId[]; size?: number }) {
  const owned = new Set(wedges);
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-label={`${wedges.length} von 6 Wissensecken`}>
      <circle cx="24" cy="24" r="22" fill="#F2ECE0" stroke="#2C2A3A" strokeWidth="2.2" />
      {TRIVIA_CATEGORIES.map((cat, idx) => {
        const start = idx * 60;
        const end = start + 60;
        const has = owned.has(cat.id);
        return (
          <path
            key={cat.id}
            d={wedgePath(24, 24, 20, start, end)}
            fill={has ? cat.color : '#E7E0D2'}
            stroke="#FFFDF7"
            strokeWidth="1.8"
          />
        );
      })}
      <circle cx="24" cy="24" r="5" fill="#FFFDF7" stroke="#2C2A3A" strokeWidth="1.8" />
    </svg>
  );
}

export interface TriviaGameAppProps {
  onBackToLauncher: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function TriviaGameApp({ onBackToLauncher, darkMode = false, onToggleDarkMode }: TriviaGameAppProps) {
  const [state, dispatch] = useReducer(triviaReducer, undefined, () => createInitialTriviaState(true, true));
  const [setupPlayers, setSetupPlayers] = useState<Array<Omit<TriviaPlayer, 'wedges'>>>(() =>
    state.players.map(({ wedges: _w, ...rest }) => rest),
  );
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [pickerPlayerId, setPickerPlayerId] = useState<string | null>(null);
  const [figureFilter, setFigureFilter] = useState<string>('all');
  const [wheelDeg, setWheelDeg] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const spinTimerRef = useRef<number | null>(null);
  const lastSpokenQRef = useRef<string | null>(null);

  const activePlayer = state.players[state.activePlayerIndex] ?? state.players[0];

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
      stopSpeech();
    };
  }, []);

  // Auto-read question & options when a question opens
  useEffect(() => {
    if (state.phase === 'QUESTION' && state.activeQuestion) {
      if (lastSpokenQRef.current === state.activeQuestion.id) return;
      lastSpokenQRef.current = state.activeQuestion.id;
      const q = state.activeQuestion;
      const opts = q.shuffledOptions
        .map((o) => o.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim())
        .join('. Oder: ');
      speakGerman(`${activePlayer.name}, ${q.question} ${opts}`, state.voiceEnabled);
    } else {
      lastSpokenQRef.current = null;
    }
  }, [state.phase, state.activeQuestion, activePlayer?.name, state.voiceEnabled]);

  const handlePlayerCount = (target: number) => {
    setSetupPlayers((prev) => {
      if (target <= prev.length) return prev.slice(0, target);
      const next = [...prev];
      while (next.length < target) {
        const idx = next.length;
        const usedColors = new Set(next.map((p) => p.elephantColor));
        const usedFigs = new Set(next.map((p) => p.figure));
        next.push({
          id: `tp-${idx + 1}-${Date.now()}`,
          name: DEFAULT_NAMES[idx] ?? `Spieler ${idx + 1}`,
          elephantColor: ALL_COLORS.find((c) => !usedColors.has(c)) ?? ALL_COLORS[idx % ALL_COLORS.length],
          figure:
            DEFAULT_INDIVIDUAL_FIGURES.find((f) => !usedFigs.has(f)) ??
            FIGURES[idx % FIGURES.length].id,
          ageGroup: 'age10',
        });
      }
      return next;
    });
  };

  const handleSpin = useCallback(() => {
    if (spinning || state.phase !== 'WHEEL') return;
    setSpinning(true);
    playCardFlip(state.soundEnabled);

    const slotIdx = Math.floor(Math.random() * WHEEL_SLOTS.length);
    const chosenSlot: WheelSlot = WHEEL_SLOTS[slotIdx];
    const sliceDeg = 360 / WHEEL_SLOTS.length;
    const centerDeg = slotIdx * sliceDeg + sliceDeg / 2;
    // Rotate so chosen slice lands at top (0 deg)
    setWheelDeg((prev) => prev + 360 * 3 + (360 - (prev % 360)) + (360 - centerDeg));

    spinTimerRef.current = window.setTimeout(() => {
      setSpinning(false);
      dispatch({ type: 'SPIN_WHEEL', forcedSlot: chosenSlot });
    }, 1050);
  }, [spinning, state.phase, state.soundEnabled]);

  const handleAnswer = (idx: number) => {
    if (!state.activeQuestion || state.phase !== 'QUESTION') return;
    stopSpeech();
    const isCorrect = idx === state.activeQuestion.shuffledCorrectIndex;
    dispatch({ type: 'ANSWER_QUESTION', optionIndex: idx });
    if (isCorrect) {
      playSuccessFanfare(state.soundEnabled);
      speakGerman(`Richtig! ${state.activeQuestion.funFact}`, state.voiceEnabled);
    } else {
      playGentleMiss(state.soundEnabled);
      const rightText = state.activeQuestion.shuffledOptions[state.activeQuestion.shuffledCorrectIndex]
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
        .trim();
      speakGerman(`Schade! Richtig wäre: ${rightText}.`, state.voiceEnabled);
    }
  };

  const handleNextTurn = () => {
    stopSpeech();
    const willWin =
      activePlayer && activePlayer.wedges.length >= TRIVIA_CATEGORIES.length;
    dispatch({ type: 'NEXT_TURN' });
    if (willWin) {
      playVictoryFanfare(state.soundEnabled);
      speakGerman(`Hurra! ${activePlayer.name} hat alle 6 Wissensecken gesammelt und gewonnen!`, state.voiceEnabled);
    }
  };

  const pickerPlayer = setupPlayers.find((p) => p.id === pickerPlayerId) ?? null;

  return (
    <div className="ea-app">
      <header className="ea-header">
        <div className="ea-header-brand">
          <button
            type="button"
            className="ea-header-btn"
            onClick={() => {
              stopSpeech();
              onBackToLauncher();
            }}
            aria-label="Zur Spiele-Auswahl"
          >
            ← Spiele
          </button>
          <div className="ea-header-title-wrap">
            <span className="ea-header-title">Fantasie-Trivial Pursuit</span>
          </div>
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
            onClick={() => dispatch({ type: 'TOGGLE_SOUND' })}
            aria-pressed={state.soundEnabled}
          >
            {state.soundEnabled ? '🔊 Ton' : '🔇 Aus'}
          </button>
          <button
            type="button"
            className="ea-header-btn"
            onClick={() => {
              stopSpeech();
              dispatch({ type: 'TOGGLE_VOICE' });
            }}
            aria-pressed={state.voiceEnabled}
          >
            {state.voiceEnabled ? '💬 Vorlesen' : '💬 Aus'}
          </button>
          {state.phase !== 'SETUP' && (
            <button
              type="button"
              className="ea-header-btn"
              onClick={() => {
                stopSpeech();
                dispatch({ type: 'BACK_TO_SETUP' });
              }}
            >
              Menü
            </button>
          )}
        </div>
      </header>

      <main className="ea-main">
        {state.phase === 'SETUP' && (
          <div className="ea-setup">
            <div className="ea-setup-card">
              <div className="ea-setup-hero">
                <PlayerPie wedges={TRIVIA_CATEGORIES.map((c) => c.id)} size={78} />
                <div>
                  <h1 className="ea-setup-hero-title">Fantasie-Trivial Pursuit</h1>
                  <p className="ea-setup-hero-sub">
                    Sammelt alle 6 bunten Wissensecken – mit Fragen passend für jedes Alter!
                  </p>
                </div>
              </div>

              <section className="ea-setup-section" aria-label="Spieler für Quiz">
                <div className="ea-setup-row-head">
                  <h2 className="ea-setup-label">1. Spieler &amp; Altersstufen</h2>
                  <div className="ea-player-stepper" role="group" aria-label="Spieleranzahl">
                    <button
                      type="button"
                      className="ea-stepper-btn"
                      disabled={setupPlayers.length <= 2}
                      onClick={() => handlePlayerCount(Math.max(2, setupPlayers.length - 1))}
                    >
                      −
                    </button>
                    <span className="ea-stepper-value">{setupPlayers.length} Spieler</span>
                    <button
                      type="button"
                      className="ea-stepper-btn"
                      disabled={setupPlayers.length >= 10}
                      onClick={() => handlePlayerCount(Math.min(10, setupPlayers.length + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="ea-players-list">
                  {setupPlayers.map((player, idx) => {
                    const colorMeta = ELEPHANT_COLOR_META[player.elephantColor];
                    return (
                      <div key={player.id} className="ea-player-row ea-trivia-player-row">
                        <button
                          type="button"
                          className="ea-figure-trigger"
                          style={{ backgroundColor: colorMeta.lightHex, borderColor: colorMeta.hex }}
                          onClick={() => setPickerPlayerId(player.id)}
                          aria-label={`Figur für ${player.name} wählen`}
                        >
                          <FigureAvatar figure={player.figure} color={player.elephantColor} size={40} />
                          <span className="ea-figure-trigger-badge">
                            {FIGURE_META_MAP[player.figure].name}
                          </span>
                        </button>

                        <input
                          type="text"
                          className="ea-player-input"
                          value={player.name}
                          maxLength={18}
                          placeholder={`Spieler ${idx + 1}`}
                          onChange={(e) =>
                            setSetupPlayers((prev) =>
                              prev.map((p) => (p.id === player.id ? { ...p, name: e.target.value } : p)),
                            )
                          }
                        />

                        <div className="ea-trivia-age-pills" role="group" aria-label={`Altersstufe für ${player.name}`}>
                          {TRIVIA_AGE_ORDER.map((age) => {
                            const selected = player.ageGroup === age;
                            return (
                              <button
                                key={age}
                                type="button"
                                className={`ea-trivia-age-btn${selected ? ' is-selected' : ''}`}
                                aria-pressed={selected}
                                onClick={() =>
                                  setSetupPlayers((prev) =>
                                    prev.map((p) => (p.id === player.id ? { ...p, ageGroup: age } : p)),
                                  )
                                }
                              >
                                {TRIVIA_AGE_LABELS[age].short}
                              </button>
                            );
                          })}
                        </div>

                        <div className="ea-color-swatches">
                          {ALL_COLORS.map((color) => {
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
                                onClick={() =>
                                  setSetupPlayers((prev) =>
                                    prev.map((p) =>
                                      p.id === player.id ? { ...p, elephantColor: color } : p,
                                    ),
                                  )
                                }
                              >
                                {selected ? '✓' : ''}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="ea-setup-section" aria-label="Ton und Vorlesen">
                <h2 className="ea-setup-label">2. Ton &amp; Vorlesen</h2>
                <div className="ea-audio-toggles">
                  <button
                    type="button"
                    className={`ea-toggle-pill${soundEnabled ? ' is-on' : ''}`}
                    onClick={() => setSoundEnabled((v) => !v)}
                  >
                    <span>{soundEnabled ? '♪' : '🔇'}</span>
                    <span>Sound {soundEnabled ? 'an' : 'aus'}</span>
                  </button>
                  <button
                    type="button"
                    className={`ea-toggle-pill${voiceEnabled ? ' is-on' : ''}`}
                    onClick={() => setVoiceEnabled((v) => !v)}
                  >
                    <span>{voiceEnabled ? '💬' : '—'}</span>
                    <span>Fragen vorlesen {voiceEnabled ? 'an' : 'aus'}</span>
                  </button>
                </div>
              </section>

              <div className="ea-setup-submit">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={() => {
                    const cleaned = setupPlayers.map((p, idx) => ({
                      ...p,
                      name: p.name.trim() || `Spieler ${idx + 1}`,
                    }));
                    dispatch({
                      type: 'START_TRIVIA',
                      players: cleaned,
                      soundEnabled,
                      voiceEnabled,
                    });
                  }}
                >
                  Quiz starten!
                </button>
              </div>
            </div>
          </div>
        )}

        {state.phase !== 'SETUP' && state.phase !== 'VICTORY' && activePlayer && (
          <div className="ea-trivia-board">
            <div className="ea-trivia-wheel-panel">
              <div className="ea-trivia-turn-banner" style={{ borderColor: ELEPHANT_COLOR_META[activePlayer.elephantColor].hex }}>
                <FigureAvatar figure={activePlayer.figure} color={activePlayer.elephantColor} size={52} />
                <div>
                  <div className="ea-trivia-turn-name">{activePlayer.name} ist dran!</div>
                  <div className="ea-trivia-turn-meta">
                    Altersstufe: <strong>{TRIVIA_AGE_LABELS[activePlayer.ageGroup].label}</strong> ·{' '}
                    {activePlayer.wedges.length}/6 Wissensecken
                  </div>
                </div>
              </div>

              <div className="ea-trivia-wheel-wrap">
                <div className="ea-trivia-pointer" aria-hidden="true">▼</div>
                <svg
                  viewBox="0 0 300 300"
                  className="ea-trivia-wheel-svg"
                  style={{
                    transform: `rotate(${wheelDeg}deg)`,
                    transition: spinning ? 'transform 1s cubic-bezier(0.2, 0.85, 0.3, 1)' : 'none',
                  }}
                >
                  {WHEEL_SLOTS.map((slot, idx) => {
                    const slice = 360 / WHEEL_SLOTS.length;
                    const start = idx * slice;
                    const end = start + slice;
                    const mid = start + slice / 2;
                    const pos = polar(150, 150, 96, mid);
                    const isJoker = slot === 'joker';
                    const cat = isJoker ? null : TRIVIA_CATEGORY_MAP[slot];
                    return (
                      <g key={slot}>
                        <path
                          d={wedgePath(150, 150, 140, start, end)}
                          fill={isJoker ? '#FFE066' : cat!.color}
                          stroke="#FFFDF7"
                          strokeWidth="3"
                        />
                        <text
                          x={pos.x}
                          y={pos.y + 8}
                          textAnchor="middle"
                          fontSize="26"
                          transform={`rotate(${mid} ${pos.x} ${pos.y})`}
                        >
                          {isJoker ? '⭐' : cat!.emoji}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="150" cy="150" r="34" fill="#FFFDF7" stroke="#2C2A3A" strokeWidth="4" />
                  <text x="150" y="156" textAnchor="middle" fontFamily="'Fredoka', sans-serif" fontSize="14" fontWeight="700" fill="#2C2A3A">
                    QUIZ
                  </text>
                </svg>
              </div>

              <button
                type="button"
                className="ea-btn ea-btn-primary ea-trivia-spin-btn"
                disabled={spinning || state.phase !== 'WHEEL'}
                onClick={handleSpin}
              >
                {spinning ? 'Rad dreht sich…' : 'Wissensrad drehen!'}
              </button>
            </div>

            <div className="ea-trivia-players-panel">
              <h2 className="ea-setup-label" style={{ marginBottom: 8 }}>
                Wissensecken (Ziel: 6)
              </h2>
              <div className="ea-trivia-scoreboard">
                {state.players.map((p, idx) => {
                  const isActive = idx === state.activePlayerIndex;
                  const meta = ELEPHANT_COLOR_META[p.elephantColor];
                  return (
                    <div
                      key={p.id}
                      className={`ea-trivia-score-card${isActive ? ' is-active' : ''}`}
                      style={{
                        '--p-accent': meta.hex,
                        backgroundColor: isActive ? meta.lightHex : '#FFFDF7',
                      } as CSSProperties}
                    >
                      <FigureAvatar figure={p.figure} color={p.elephantColor} size={38} />
                      <div className="ea-trivia-score-info">
                        <span className="ea-trivia-score-name">{p.name}</span>
                        <span className="ea-trivia-score-age">{TRIVIA_AGE_LABELS[p.ageGroup].short}</span>
                      </div>
                      <PlayerPie wedges={p.wedges} size={44} />
                    </div>
                  );
                })}
              </div>

              <div className="ea-trivia-legend">
                {TRIVIA_CATEGORIES.map((cat) => (
                  <span key={cat.id} className="ea-trivia-legend-item" style={{ backgroundColor: cat.lightColor, color: cat.darkColor }}>
                    {cat.emoji} {cat.shortName}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Joker Category Picker */}
        {state.phase === 'CHOOSE_CATEGORY' && activePlayer && (
          <div className="tf-overlay tf-overlay--dim" role="dialog" aria-modal="true">
            <div className="tf-panel ea-trivia-modal">
              <h2 className="tf-heading tf-heading--celebrate">⭐ Glücksfeld!</h2>
              <p className="ea-trivia-modal-sub">
                {activePlayer.name}, such dir eine Kategorie für deine nächste Wissensecke aus:
              </p>
              <div className="ea-trivia-cat-grid">
                {TRIVIA_CATEGORIES.map((cat) => {
                  const has = activePlayer.wedges.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className="ea-trivia-cat-btn"
                      style={{
                        backgroundColor: cat.lightColor,
                        borderColor: cat.color,
                        color: cat.darkColor,
                      }}
                      onClick={() => dispatch({ type: 'PICK_CATEGORY', category: cat.id })}
                    >
                      <span className="ea-trivia-cat-emoji">{cat.emoji}</span>
                      <span>{cat.name}</span>
                      {has && <span className="ea-trivia-cat-owned">✓ schon gesammelt</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Question & Feedback Modal */}
        {(state.phase === 'QUESTION' || state.phase === 'ANSWER_FEEDBACK') &&
          state.activeQuestion &&
          activePlayer && (
            <div className="tf-overlay tf-overlay--dim" role="dialog" aria-modal="true">
              <div className="tf-panel ea-trivia-modal">
                {(() => {
                  const q = state.activeQuestion;
                  const cat = TRIVIA_CATEGORY_MAP[q.category];
                  return (
                    <>
                      <div className="ea-trivia-q-top">
                        <span
                          className="ea-trivia-q-cat"
                          style={{ backgroundColor: cat.lightColor, color: cat.darkColor, borderColor: cat.color }}
                        >
                          {cat.emoji} {cat.name}
                        </span>
                        <span className="ea-trivia-q-age">
                          {activePlayer.name} · {TRIVIA_AGE_LABELS[activePlayer.ageGroup].label}
                        </span>
                        <button
                          type="button"
                          className="tf-btn tf-btn--blue tf-btn--round"
                          aria-label="Frage vorlesen"
                          onClick={() => {
                            const opts = q.shuffledOptions
                              .map((o) => o.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim())
                              .join('. Oder: ');
                            speakGerman(`${q.question} ${opts}`, true);
                          }}
                        >
                          🔊
                        </button>
                      </div>

                      <h2 className="ea-trivia-q-text">{q.question}</h2>

                      <div className="ea-trivia-options">
                        {q.shuffledOptions.map((opt, idx) => {
                          const letter = ['A', 'B', 'C', 'D'][idx] ?? '';
                          const isAnswered = state.phase === 'ANSWER_FEEDBACK';
                          const isSelected = state.selectedOptionIndex === idx;
                          const isCorrect = idx === q.shuffledCorrectIndex;
                          let cls = 'ea-trivia-opt';
                          if (isAnswered) {
                            if (isCorrect) cls += ' is-correct';
                            else if (isSelected) cls += ' is-wrong';
                          }
                          return (
                            <button
                              key={idx}
                              type="button"
                              className={cls}
                              disabled={isAnswered}
                              onClick={() => handleAnswer(idx)}
                            >
                              <span className="ea-trivia-opt-key">{letter}</span>
                              <span className="ea-trivia-opt-label">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {state.phase === 'ANSWER_FEEDBACK' && (
                        <div className={`ea-trivia-feedback${state.lastAnswerCorrect ? ' is-ok' : ' is-miss'}`}>
                          <div className="ea-trivia-feedback-title">
                            {state.lastAnswerCorrect
                              ? state.lastWonWedge
                                ? `🎉 Richtig! Neues Tortenstück in „${cat.name}“!`
                                : '🎉 Richtig! Du darfst nochmal drehen!'
                              : '💡 Knapp daneben – nächster Spieler ist dran!'}
                          </div>
                          <p className="ea-trivia-feedback-fact">{q.funFact}</p>
                          <button
                            type="button"
                            className="ea-btn ea-btn-primary"
                            onClick={handleNextTurn}
                          >
                            {activePlayer.wedges.length >= TRIVIA_CATEGORIES.length
                              ? 'Sieg feiern! →'
                              : state.lastAnswerCorrect
                                ? 'Nochmal drehen →'
                                : 'Weiter →'}
                          </button>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          )}

        {state.phase === 'VICTORY' && activePlayer && (
          <div className="ea-victory-screen">
            <div className="ea-victory-card">
              <div style={{ display: 'flex', justifyContent: 'center', gap: 18, alignItems: 'center' }}>
                <FigureAvatar figure={activePlayer.figure} color={activePlayer.elephantColor} size={96} />
                <PlayerPie wedges={activePlayer.wedges} size={90} />
              </div>
              <h1 className="ea-victory-title">{activePlayer.name} gewinnt das Quiz!</h1>
              <p className="ea-victory-subtitle">
                Alle 6 bunten Wissensecken gesammelt in {state.roundsPlayed} Runden!
              </p>
              <div className="ea-victory-actions">
                <button
                  type="button"
                  className="ea-btn ea-btn-primary"
                  onClick={() => dispatch({ type: 'PLAY_AGAIN' })}
                >
                  Nochmal spielen
                </button>
                <button
                  type="button"
                  className="ea-btn ea-btn-mint"
                  onClick={() => dispatch({ type: 'BACK_TO_SETUP' })}
                >
                  Quiz-Menü
                </button>
                <button
                  type="button"
                  className="ea-btn"
                  onClick={onBackToLauncher}
                >
                  Spiele-Auswahl
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {pickerPlayer && (
        <div
          className="ea-figure-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPickerPlayerId(null);
          }}
        >
          <div className="ea-figure-modal">
            <div className="ea-figure-modal-head">
              <h3 className="ea-figure-modal-title">Figur wählen für {pickerPlayer.name}</h3>
              <button
                type="button"
                className="ea-figure-modal-close"
                onClick={() => setPickerPlayerId(null)}
              >
                ×
              </button>
            </div>
            <div className="ea-figure-tabs">
              {FIGURE_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`ea-figure-tab${figureFilter === t.id ? ' is-selected' : ''}`}
                  onClick={() => setFigureFilter(t.id)}
                >
                  {t.title}
                </button>
              ))}
            </div>
            <div className="ea-figure-grid">
              {FIGURES.filter((f) => figureFilter === 'all' || f.category === figureFilter).map((fig) => (
                <button
                  key={fig.id}
                  type="button"
                  className={`ea-figure-option${pickerPlayer.figure === fig.id ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSetupPlayers((prev) =>
                      prev.map((p) => (p.id === pickerPlayer.id ? { ...p, figure: fig.id as FigureType } : p)),
                    );
                    setPickerPlayerId(null);
                  }}
                >
                  <FigureAvatar figure={fig.id} color={pickerPlayer.elephantColor} size={56} />
                  <span className="ea-figure-option-name">{fig.name}</span>
                  <span className="ea-figure-option-desc">{fig.description}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
