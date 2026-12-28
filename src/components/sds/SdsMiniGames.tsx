import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { STROOP_COLORS } from '../../data/sdsData';
import {
  generateAnagramSet,
  generateEstimateSet,
  generateMathProblems,
  generateMemorySequence,
  generateQuizSet,
  generateReactionDelays,
  generateSkillTargets,
  generateStroopItems,
  generateWimmelbildScene,
  type MiniGameId,
} from '../../engine/schlagDenStar';
import {
  playCardFlip,
  playGentleMiss,
  playSuccessFanfare,
  playTimerEnd,
} from '../../utils/audio';

export interface MiniGameResult {
  score: number;
  timeMs: number;
  summary: string;
}

export interface SdsMiniGameProps {
  gameId: MiniGameId;
  seed: string;
  soundEnabled: boolean;
  paused?: boolean;
  onProgress: (text: string) => void;
  onComplete: (result: MiniGameResult) => void;
}

// =========================================================================
// 1. WIMMELBILD-JAGD
// =========================================================================
function WimmelbildGame({ seed, soundEnabled, paused, onProgress, onComplete }: Omit<SdsMiniGameProps, 'gameId'>) {
  const scene = useMemo(() => generateWimmelbildScene(seed), [seed]);
  const [targetPos, setTargetPos] = useState(0);
  const [foundIds, setFoundIds] = useState<number[]>([]);
  const [wrongId, setWrongId] = useState<number | null>(null);
  const [secsLeft, setSecsLeft] = useState(35);
  const startRef = useRef(Date.now());
  const doneRef = useRef(false);

  const finish = useCallback(
    (foundCount: number) => {
      if (doneRef.current) return;
      doneRef.current = true;
      const ms = Date.now() - startRef.current;
      onComplete({
        score: foundCount,
        timeMs: ms,
        summary: `${foundCount}/5 in ${(ms / 1000).toFixed(1)} s`,
      });
    },
    [onComplete],
  );

  useEffect(() => {
    if (paused || doneRef.current) return;
    if (secsLeft <= 0) {
      playTimerEnd(soundEnabled);
      finish(foundIds.length);
      return;
    }
    const id = window.setTimeout(() => setSecsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [secsLeft, paused, soundEnabled, finish, foundIds.length]);

  const wantedIdx = scene.targetIndices[targetPos];
  const wantedEmoji = wantedIdx !== undefined ? scene.items[wantedIdx]?.emoji : '🎉';

  const handleTap = (idx: number) => {
    if (paused || doneRef.current || foundIds.includes(idx)) return;
    if (idx === wantedIdx) {
      const nextFound = [...foundIds, idx];
      setFoundIds(nextFound);
      setWrongId(null);
      playSuccessFanfare(soundEnabled);
      onProgress(`${nextFound.length}/5 gefunden!`);
      if (nextFound.length >= scene.targetIndices.length) {
        finish(nextFound.length);
      } else {
        setTargetPos((p) => p + 1);
      }
    } else {
      setWrongId(idx);
      playGentleMiss(soundEnabled);
      window.setTimeout(() => setWrongId((w) => (w === idx ? null : w)), 420);
    }
  };

  return (
    <div className="ea-sds-mg">
      <div className="ea-sds-mg-bar">
        <span className="ea-sds-target-chip">
          Finde: <strong className="ea-sds-wanted-emoji">{wantedEmoji}</strong> ({targetPos + 1}/5)
        </span>
        <span className="ea-sds-mg-timer">⏱ {secsLeft}s</span>
      </div>
      <div className="ea-sds-wimmel-board" aria-label={`Wimmelbild ${scene.themeName}`}>
        {scene.items.map((item) => {
          const isFound = foundIds.includes(item.id);
          const isWrong = wrongId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`ea-sds-wimmel-item${isFound ? ' is-found' : ''}${isWrong ? ' is-wrong' : ''}`}
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                transform: `translate(-50%, -50%) rotate(${item.rot}deg) scale(${item.scale})`,
              }}
              onClick={() => handleTap(item.id)}
              aria-label={`Symbol ${item.emoji}`}
            >
              {item.emoji}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// =========================================================================
// 2. WISSENS-SPRINT (Quiz)
// =========================================================================
function QuizSprintGame({ seed, soundEnabled, paused, onProgress, onComplete }: Omit<SdsMiniGameProps, 'gameId'>) {
  const questions = useMemo(() => generateQuizSet(seed), [seed]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const startRef = useRef(Date.now());
  const doneRef = useRef(false);

  const q = questions[idx];

  const handlePick = (optIdx: number) => {
    if (paused || doneRef.current || flash || !q) return;
    const correct = optIdx === q.correctIndex;
    const nextScore = score + (correct ? 1 : 0);
    setScore(nextScore);
    setFlash(correct ? 'ok' : 'bad');
    if (correct) playSuccessFanfare(soundEnabled);
    else playGentleMiss(soundEnabled);
    onProgress(`Frage ${idx + 1}/5 (${nextScore} richtig)`);

    window.setTimeout(() => {
      setFlash(null);
      if (idx + 1 >= questions.length) {
        if (doneRef.current) return;
        doneRef.current = true;
        const ms = Date.now() - startRef.current;
        onComplete({
          score: nextScore,
          timeMs: ms,
          summary: `${nextScore}/5 richtig (${(ms / 1000).toFixed(1)} s)`,
        });
      } else {
        setIdx((i) => i + 1);
      }
    }, 520);
  };

  if (!q) return null;

  return (
    <div className="ea-sds-mg">
      <div className="ea-sds-mg-bar">
        <span>Frage {idx + 1} / {questions.length}</span>
        <strong>Richtig: {score}</strong>
      </div>
      <h3 className="ea-trivia-q-text">{q.question}</h3>
      <div className="ea-trivia-options">
        {q.options.map((opt, i) => (
          <button
            key={`${q.id}-${i}`}
            type="button"
            className={`ea-trivia-opt${flash && i === q.correctIndex ? ' is-correct' : ''}`}
            disabled={Boolean(flash)}
            onClick={() => handlePick(i)}
          >
            <span className="ea-trivia-opt-key">{String.fromCharCode(65 + i)}</span>
            <span>{opt}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// =========================================================================
// 3. ZIEL-JAGD (Geschick)
// =========================================================================
function SkillTargetGame({ seed, soundEnabled, paused, onProgress, onComplete }: Omit<SdsMiniGameProps, 'gameId'>) {
  const targets = useMemo(() => generateSkillTargets(seed), [seed]);
  const [cursor, setCursor] = useState(0);
  const [score, setScore] = useState(0);
  const [secsLeft, setSecsLeft] = useState(20);
  const doneRef = useRef(false);
  const scoreRef = useRef(0);
  scoreRef.current = score;

  useEffect(() => {
    if (paused || doneRef.current) return;
    if (secsLeft <= 0) {
      playTimerEnd(soundEnabled);
      doneRef.current = true;
      onComplete({
        score: scoreRef.current,
        timeMs: 20000,
        summary: `${scoreRef.current} Punkte`,
      });
      return;
    }
    const id = window.setTimeout(() => setSecsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [secsLeft, paused, soundEnabled, onComplete]);

  // Auto-advance targets every 1.7s so bombs eventually leave too
  useEffect(() => {
    if (paused || doneRef.current) return;
    const id = window.setInterval(() => {
      setCursor((c) => (c + 1) % targets.length);
    }, 1700);
    return () => window.clearInterval(id);
  }, [paused, targets.length]);

  const active1 = targets[cursor % targets.length];
  const active2 = targets[(cursor + 1) % targets.length];
  const visible = active1 && active2 && active1.id !== active2.id ? [active1, active2] : active1 ? [active1] : [];

  const handleHit = (pts: number) => {
    if (paused || doneRef.current) return;
    const next = score + pts;
    setScore(next);
    if (pts > 0) playSuccessFanfare(soundEnabled);
    else playGentleMiss(soundEnabled);
    setCursor((c) => (c + 1) % targets.length);
    onProgress(`${next} Punkte`);
  };

  return (
    <div className="ea-sds-mg">
      <div className="ea-sds-mg-bar">
        <span>Punkte: <strong>{score}</strong></span>
        <span className="ea-sds-mg-timer">⏱ {secsLeft}s</span>
      </div>
      <div className="ea-sds-arena" aria-label="Ziel-Arena">
        {visible.map((t) => (
          <button
            key={`${cursor}-${t.id}`}
            type="button"
            className={`ea-sds-target is-${t.kind}`}
            style={{ left: `${t.x}%`, top: `${t.y}%` }}
            onClick={() => handleHit(t.points)}
          >
            {t.kind === 'bomb' ? '💣' : t.kind === 'gem' ? '💎' : '⭐'}
          </button>
        ))}
      </div>
    </div>
  );
}

// =========================================================================
// 4. BLITZ-REAKTION
// =========================================================================
function ReactionGame({ seed, soundEnabled, paused, onProgress, onComplete }: Omit<SdsMiniGameProps, 'gameId'>) {
  const delays = useMemo(() => generateReactionDelays(seed), [seed]);
  const [round, setRound] = useState(0);
  const [state, setState] = useState<'wait' | 'go' | 'flash'>('wait');
  const [times, setTimes] = useState<number[]>([]);
  const [note, setNote] = useState<string>('Warte auf GRÜN…');
  const goTimeRef = useRef<number>(0);
  const doneRef = useRef(false);

  useEffect(() => {
    if (paused || doneRef.current || state !== 'wait') return;
    const id = window.setTimeout(() => {
      goTimeRef.current = performance.now();
      setState('go');
      setNote('JETZT TIPPEN!');
    }, delays[round] ?? 2200);
    return () => window.clearTimeout(id);
  }, [round, state, delays, paused]);

  const handleTap = () => {
    if (paused || doneRef.current || state === 'flash') return;
    let ms = 0;
    if (state === 'wait') {
      ms = 600;
      setNote('⚠️ Fehlstart! +600 ms Strafe');
      playGentleMiss(soundEnabled);
    } else {
      ms = Math.round(performance.now() - goTimeRef.current);
      setNote(`⚡ ${ms} ms!`);
      playSuccessFanfare(soundEnabled);
    }

    const nextTimes = [...times, ms];
    setTimes(nextTimes);
    setState('flash');
    onProgress(`Runde ${round + 1}/3: ${ms} ms`);

    window.setTimeout(() => {
      if (nextTimes.length >= 3) {
        if (doneRef.current) return;
        doneRef.current = true;
        const total = nextTimes.reduce((a, b) => a + b, 0);
        onComplete({
          score: total,
          timeMs: total,
          summary: `${total} ms gesamt (${nextTimes.join(' + ')})`,
        });
      } else {
        setRound((r) => r + 1);
        setState('wait');
        setNote('Warte auf GRÜN…');
      }
    }, 800);
  };

  return (
    <div className="ea-sds-mg">
      <div className="ea-sds-mg-bar">
        <span>Runde {Math.min(round + 1, 3)} / 3</span>
        <strong>{times.reduce((a, b) => a + b, 0)} ms</strong>
      </div>
      <button
        type="button"
        className={`ea-sds-react-box is-${state}`}
        onClick={handleTap}
      >
        <span>{note}</span>
      </button>
    </div>
  );
}

// =========================================================================
// 5. FARB-FOLGE (Simon Says)
// =========================================================================
const SIMON_PADS = [
  { color: '#ee5d5b', label: 'Rot' },
  { color: '#4ea3e3', label: 'Blau' },
  { color: '#58b970', label: 'Grün' },
  { color: '#f5bd33', label: 'Gelb' },
];

function MemoryGame({ seed, soundEnabled, paused, onProgress, onComplete }: Omit<SdsMiniGameProps, 'gameId'>) {
  const sequence = useMemo(() => generateMemorySequence(seed), [seed]);
  const [length, setLength] = useState(3);
  const [showing, setShowing] = useState(true);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [inputIdx, setInputIdx] = useState(0);
  const startRef = useRef(Date.now());
  const doneRef = useRef(false);

  useEffect(() => {
    if (paused || doneRef.current) return;
    setShowing(true);
    setInputIdx(0);
    const timers: number[] = [];
    for (let i = 0; i < length; i += 1) {
      timers.push(
        window.setTimeout(() => {
          setActivePad(sequence[i]);
          playCardFlip(soundEnabled);
        }, 450 + i * 620),
      );
      timers.push(
        window.setTimeout(() => {
          setActivePad(null);
        }, 450 + i * 620 + 360),
      );
    }
    timers.push(
      window.setTimeout(() => {
        setShowing(false);
      }, 450 + length * 620 + 80),
    );
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [length, sequence, soundEnabled, paused]);

  const handlePad = (padIdx: number) => {
    if (showing || paused || doneRef.current) return;
    setActivePad(padIdx);
    window.setTimeout(() => setActivePad((p) => (p === padIdx ? null : p)), 180);

    if (padIdx !== sequence[inputIdx]) {
      playGentleMiss(soundEnabled);
      doneRef.current = true;
      const completed = Math.max(0, length - 1);
      const ms = Date.now() - startRef.current;
      onComplete({
        score: completed,
        timeMs: ms,
        summary: `Folge bis Länge ${completed}`,
      });
      return;
    }

    playCardFlip(soundEnabled);
    if (inputIdx + 1 >= length) {
      playSuccessFanfare(soundEnabled);
      onProgress(`Länge ${length} geschafft!`);
      if (length >= 7) {
        doneRef.current = true;
        const ms = Date.now() - startRef.current;
        onComplete({ score: 7, timeMs: ms, summary: 'Alle 7 geschafft! 🏆' });
      } else {
        setLength((l) => l + 1);
      }
    } else {
      setInputIdx((i) => i + 1);
    }
  };

  return (
    <div className="ea-sds-mg">
      <div className="ea-sds-mg-bar">
        <span>{showing ? '👀 Merke dir die Folge!' : `🎯 Nachspielen (${inputIdx + 1}/${length})`}</span>
        <strong>Länge {length}</strong>
      </div>
      <div className="ea-sds-simon-grid">
        {SIMON_PADS.map((pad, idx) => (
          <button
            key={pad.label}
            type="button"
            className={`ea-sds-simon-pad${activePad === idx ? ' is-lit' : ''}`}
            style={{ background: pad.color }}
            disabled={showing}
            onClick={() => handlePad(idx)}
            aria-label={pad.label}
          />
        ))}
      </div>
    </div>
  );
}

// =========================================================================
// 6. SCHÄTZ-DUELL
// =========================================================================
function EstimateGame({ seed, soundEnabled, paused, onProgress, onComplete }: Omit<SdsMiniGameProps, 'gameId'>) {
  const questions = useMemo(() => generateEstimateSet(seed), [seed]);
  const [idx, setIdx] = useState(0);
  const [guess, setGuess] = useState(() =>
    questions[0] ? Math.round((questions[0].min + questions[0].max) / 2) : 0,
  );
  const [errSum, setErrSum] = useState(0);
  const startRef = useRef(Date.now());
  const doneRef = useRef(false);

  const q = questions[idx];
  if (!q) return null;

  const handleSubmit = () => {
    if (paused || doneRef.current) return;
    const relErr = Math.round((Math.abs(guess - q.answer) / Math.max(1, q.answer)) * 100);
    const nextSum = errSum + relErr;
    setErrSum(nextSum);
    playCardFlip(soundEnabled);
    onProgress(`Frage ${idx + 1}/3 abgeschickt`);

    if (idx + 1 >= questions.length) {
      doneRef.current = true;
      const ms = Date.now() - startRef.current;
      onComplete({
        score: nextSum,
        timeMs: ms,
        summary: `${nextSum}% Abweichung gesamt`,
      });
    } else {
      const nextQ = questions[idx + 1];
      setIdx(idx + 1);
      setGuess(Math.round((nextQ.min + nextQ.max) / 2));
    }
  };

  return (
    <div className="ea-sds-mg">
      <div className="ea-sds-mg-bar">
        <span>Schätzfrage {idx + 1} / {questions.length}</span>
        <span>Je weniger %, desto besser!</span>
      </div>
      <h3 className="ea-trivia-q-text">{q.question}</h3>
      <div className="ea-sds-est-val">
        <strong>{guess.toLocaleString('de-DE')} {q.unit}</strong>
      </div>
      <input
        type="range"
        min={q.min}
        max={q.max}
        step={q.step}
        value={guess}
        onChange={(e) => setGuess(Number(e.target.value))}
        className="ea-sds-slider"
      />
      <div className="ea-wb-actions">
        <button
          type="button"
          className="ea-pill-btn"
          onClick={() => setGuess((g) => Math.max(q.min, g - q.step * 5))}
        >
          −{q.step * 5}
        </button>
        <button type="button" className="ea-btn ea-btn-primary" onClick={handleSubmit}>
          Schätzung abgeben ✓
        </button>
        <button
          type="button"
          className="ea-pill-btn"
          onClick={() => setGuess((g) => Math.min(q.max, g + q.step * 5))}
        >
          +{q.step * 5}
        </button>
      </div>
    </div>
  );
}

// =========================================================================
// 7. MATHE-BLITZ
// =========================================================================
function MathBlitzGame({ seed, soundEnabled, paused, onProgress, onComplete }: Omit<SdsMiniGameProps, 'gameId'>) {
  const problems = useMemo(() => generateMathProblems(seed), [seed]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [secsLeft, setSecsLeft] = useState(25);
  const doneRef = useRef(false);
  const scoreRef = useRef(0);
  scoreRef.current = score;

  useEffect(() => {
    if (paused || doneRef.current) return;
    if (secsLeft <= 0) {
      playTimerEnd(soundEnabled);
      doneRef.current = true;
      onComplete({
        score: scoreRef.current,
        timeMs: 25000,
        summary: `${scoreRef.current} Aufgaben richtig`,
      });
      return;
    }
    const id = window.setTimeout(() => setSecsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [secsLeft, paused, soundEnabled, onComplete]);

  const p = problems[idx % problems.length];

  const handleAns = (optIdx: number) => {
    if (paused || doneRef.current) return;
    const right = optIdx === p.correctIndex;
    const nextScore = score + (right ? 1 : 0);
    setScore(nextScore);
    if (right) playSuccessFanfare(soundEnabled);
    else playGentleMiss(soundEnabled);
    setIdx((i) => i + 1);
    onProgress(`${nextScore} richtig`);
  };

  return (
    <div className="ea-sds-mg">
      <div className="ea-sds-mg-bar">
        <span>Richtig: <strong>{score}</strong></span>
        <span className="ea-sds-mg-timer">⏱ {secsLeft}s</span>
      </div>
      <div className="ea-sds-big-prompt">{p.prompt}</div>
      <div className="ea-trivia-options">
        {p.options.map((val, i) => (
          <button
            key={`${idx}-${val}`}
            type="button"
            className="ea-trivia-opt ea-sds-num-opt"
            onClick={() => handleAns(i)}
          >
            {val}
          </button>
        ))}
      </div>
    </div>
  );
}

// =========================================================================
// 8. FARB-FALLE (Stroop)
// =========================================================================
function StroopGame({ seed, soundEnabled, paused, onProgress, onComplete }: Omit<SdsMiniGameProps, 'gameId'>) {
  const items = useMemo(() => generateStroopItems(seed), [seed]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [secsLeft, setSecsLeft] = useState(25);
  const doneRef = useRef(false);
  const scoreRef = useRef(0);
  scoreRef.current = score;

  useEffect(() => {
    if (paused || doneRef.current) return;
    if (secsLeft <= 0) {
      playTimerEnd(soundEnabled);
      doneRef.current = true;
      onComplete({
        score: scoreRef.current,
        timeMs: 25000,
        summary: `${scoreRef.current} Punkte`,
      });
      return;
    }
    const id = window.setTimeout(() => setSecsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [secsLeft, paused, soundEnabled, onComplete]);

  const item = items[idx % items.length];

  const handlePickColor = (colorIdx: number) => {
    if (paused || doneRef.current) return;
    const right = colorIdx === item.inkColorIdx;
    const nextScore = score + (right ? 1 : -1);
    setScore(nextScore);
    if (right) playSuccessFanfare(soundEnabled);
    else playGentleMiss(soundEnabled);
    setIdx((i) => i + 1);
    onProgress(`${nextScore} Punkte`);
  };

  return (
    <div className="ea-sds-mg">
      <div className="ea-sds-mg-bar">
        <span>Tippe die <strong>SCHRIFTFARBE</strong>! · <strong>{score}</strong></span>
        <span className="ea-sds-mg-timer">⏱ {secsLeft}s</span>
      </div>
      <div className="ea-sds-big-prompt" style={{ color: item.inkHex }}>
        {item.wordLabel}
      </div>
      <div className="ea-trivia-options">
        {STROOP_COLORS.map((c, i) => (
          <button
            key={c.label}
            type="button"
            className="ea-sds-stroop-btn"
            style={{ background: c.hex }}
            onClick={() => handlePickColor(i)}
          >
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// =========================================================================
// 9. WORT-SALAT (Anagramm)
// =========================================================================
function AnagramGame({ seed, soundEnabled, paused, onProgress, onComplete }: Omit<SdsMiniGameProps, 'gameId'>) {
  const words = useMemo(() => generateAnagramSet(seed), [seed]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [solved, setSolved] = useState(0);
  const [secsLeft, setSecsLeft] = useState(45);
  const [wrongFlash, setWrongFlash] = useState(false);
  const startRef = useRef(Date.now());
  const doneRef = useRef(false);
  const solvedRef = useRef(0);
  solvedRef.current = solved;

  const finish = useCallback(
    (count: number) => {
      if (doneRef.current) return;
      doneRef.current = true;
      const ms = Date.now() - startRef.current;
      onComplete({
        score: count,
        timeMs: ms,
        summary: `${count}/5 Wörter (${(ms / 1000).toFixed(1)} s)`,
      });
    },
    [onComplete],
  );

  useEffect(() => {
    if (paused || doneRef.current) return;
    if (secsLeft <= 0) {
      playTimerEnd(soundEnabled);
      finish(solvedRef.current);
      return;
    }
    const id = window.setTimeout(() => setSecsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [secsLeft, paused, soundEnabled, finish]);

  const entry = words[idx];
  if (!entry) return null;

  const attempt = picked.map((i) => entry.scrambled[i]).join('');

  const handlePickLetter = (tileIdx: number) => {
    if (paused || doneRef.current || picked.includes(tileIdx)) return;
    const nextPicked = [...picked, tileIdx];
    setPicked(nextPicked);
    playCardFlip(soundEnabled);

    if (nextPicked.length === entry.scrambled.length) {
      const built = nextPicked.map((i) => entry.scrambled[i]).join('');
      if (built === entry.word) {
        const nextSolved = solved + 1;
        setSolved(nextSolved);
        playSuccessFanfare(soundEnabled);
        onProgress(`${nextSolved}/5 gelöst!`);
        window.setTimeout(() => {
          setPicked([]);
          if (idx + 1 >= words.length) finish(nextSolved);
          else setIdx((w) => w + 1);
        }, 380);
      } else {
        setWrongFlash(true);
        playGentleMiss(soundEnabled);
        window.setTimeout(() => {
          setWrongFlash(false);
          setPicked([]);
        }, 420);
      }
    }
  };

  return (
    <div className="ea-sds-mg">
      <div className="ea-sds-mg-bar">
        <span>Wort {idx + 1}/5 · Gelöst: <strong>{solved}</strong></span>
        <span className="ea-sds-mg-timer">⏱ {secsLeft}s</span>
      </div>
      <div className="ea-sds-anag-clue">{entry.emoji}</div>
      <div className={`ea-sds-anag-answer${wrongFlash ? ' is-wrong' : ''}`}>
        {attempt || <span className="ea-wb-placeholder">Tippe die Buchstaben in der richtigen Reihenfolge…</span>}
      </div>
      <div className="ea-sds-anag-tiles">
        {entry.scrambled.map((ch, i) => {
          const used = picked.includes(i);
          return (
            <button
              key={`${idx}-${i}`}
              type="button"
              className={`ea-sds-anag-tile${used ? ' is-used' : ''}`}
              disabled={used}
              onClick={() => handlePickLetter(i)}
            >
              {ch}
            </button>
          );
        })}
      </div>
      <div className="ea-wb-actions">
        <button type="button" className="ea-pill-btn" onClick={() => setPicked([])}>
          Leeren
        </button>
        <button
          type="button"
          className="ea-pill-btn"
          onClick={() => {
            setPicked([]);
            if (idx + 1 >= words.length) finish(solved);
            else setIdx((w) => w + 1);
          }}
        >
          Überspringen →
        </button>
      </div>
    </div>
  );
}

// =========================================================================
// DISPATCHER
// =========================================================================
export function SdsMiniGames(props: SdsMiniGameProps) {
  switch (props.gameId) {
    case 'wimmelbild':
      return <WimmelbildGame {...props} />;
    case 'quiz':
      return <QuizSprintGame {...props} />;
    case 'skill_target':
      return <SkillTargetGame {...props} />;
    case 'reaction':
      return <ReactionGame {...props} />;
    case 'memory':
      return <MemoryGame {...props} />;
    case 'estimate':
      return <EstimateGame {...props} />;
    case 'math':
      return <MathBlitzGame {...props} />;
    case 'stroop':
      return <StroopGame {...props} />;
    case 'anagram':
      return <AnagramGame {...props} />;
  }
}
