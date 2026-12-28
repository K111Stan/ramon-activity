import { MILLIONAIRE_QUESTIONS } from '../data/millionaireQuestions';
import {
  ANAGRAM_WORDS,
  ESTIMATE_QUESTIONS,
  STROOP_COLORS,
  WIMMEL_THEMES,
  type EstimateQuestion,
} from '../data/sdsData';
import { TRIVIA_QUESTIONS } from '../data/triviaQuestions';
import { hashSeed, mulberry32 } from './wordblitz';

export type MiniGameId =
  | 'wimmelbild'
  | 'quiz'
  | 'skill_target'
  | 'reaction'
  | 'memory'
  | 'estimate'
  | 'math'
  | 'stroop'
  | 'anagram';

export type SdsLength = 'short' | 'standard' | 'mega';

export interface MiniGameMeta {
  title: string;
  category: string;
  emoji: string;
  rules: string;
  lowerIsBetter?: boolean;
}

export const MINI_GAME_META: Record<MiniGameId, MiniGameMeta> = {
  wimmelbild: {
    title: 'Wimmelbild-Jagd',
    category: 'Wimmelbild',
    emoji: '🔍',
    rules: 'Finde 5 gesuchte Symbole im Wimmelbild so schnell wie möglich! (max. 35 s)',
  },
  quiz: {
    title: 'Wissens-Sprint',
    category: 'Wissen',
    emoji: '🧠',
    rules: 'Beantworte 5 Fragen richtig – bei Gleichstand entscheidet die schnellere Zeit!',
  },
  skill_target: {
    title: 'Ziel-Jagd',
    category: 'Geschick',
    emoji: '🎯',
    rules: '20 Sekunden: Triff ⭐ (+1) und 💎 (+2) – aber vermeide 💣 (−2)!',
  },
  reaction: {
    title: 'Blitz-Reaktion',
    category: 'Reaktion',
    emoji: '⚡',
    rules: '3 Runden: Warte auf GRÜN und tippe sofort! Fehlstart gibt +600 ms Strafe.',
    lowerIsBetter: true,
  },
  memory: {
    title: 'Farb-Folge (Simon)',
    category: 'Gedächtnis',
    emoji: '🎵',
    rules: 'Merke dir die blinkende Farbreihenfolge und tippe sie fehlerfrei nach!',
  },
  estimate: {
    title: 'Schätz-Duell',
    category: 'Schätzen',
    emoji: '📏',
    rules: '3 Schätzfragen: Wer insgesamt am nächsten dran liegt, gewinnt!',
    lowerIsBetter: true,
  },
  math: {
    title: 'Mathe-Blitz',
    category: 'Wissen & Tempo',
    emoji: '➕',
    rules: '25 Sekunden Kopfrechnen: So viele richtige Lösungen wie möglich!',
  },
  stroop: {
    title: 'Farb-Falle',
    category: 'Konzentration',
    emoji: '🎨',
    rules: '25 Sekunden: Tippe immer die SCHRIFTFARBE – nicht das gelesene Wort! (+1 / −1)',
  },
  anagram: {
    title: 'Wort-Salat',
    category: 'Sprache',
    emoji: '🔤',
    rules: '45 Sekunden: Setze bis zu 5 verdrehte Wörter aus den Buchstaben zusammen!',
  },
};

export const SDS_LENGTH_OPTIONS: Array<{ id: SdsLength; label: string; count: number }> = [
  { id: 'short', label: '⚡ Kurz (5 Spiele)', count: 5 },
  { id: 'standard', label: '🏆 Show (7 Spiele)', count: 7 },
  { id: 'mega', label: '👑 Mega (9 Spiele)', count: 9 },
];

export function getTotalGamesForLength(length: SdsLength): number {
  return SDS_LENGTH_OPTIONS.find((o) => o.id === length)?.count ?? 5;
}

/**
 * Escalating points: game i (0-based) is worth (i + 1) points.
 * Total = n*(n+1)/2. Majority needed = floor(total/2) + 1.
 * 5 -> 8, 7 -> 15, 9 -> 23.
 */
export function getWinThreshold(totalGames: number): number {
  const totalPoints = (totalGames * (totalGames + 1)) / 2;
  return Math.floor(totalPoints / 2) + 1;
}

function shuffleDet<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Deterministically builds the game playlist.
 * Always guarantees wimmelbild, quiz, and skill_target within the first 5 games.
 */
export function buildSdsPlaylist(seed: string, totalGames: number): MiniGameId[] {
  const rng = mulberry32(hashSeed(`${seed}-sds-list`));
  const mustHave: MiniGameId[] = ['wimmelbild', 'quiz', 'skill_target'];
  const others: MiniGameId[] = ['reaction', 'memory', 'estimate', 'math', 'stroop', 'anagram'];

  const shuffledOthers = shuffleDet(others, rng);
  const firstFive = shuffleDet([...mustHave, ...shuffledOthers.slice(0, 2)], rng);
  const rest = shuffledOthers.slice(2);
  return [...firstFive, ...rest].slice(0, totalGames);
}

// ---------- Mini-Game Generators ----------

export interface WimmelItem {
  id: number;
  emoji: string;
  x: number; // % within cell/board
  y: number;
  rot: number;
  scale: number;
}

export interface WimmelScene {
  themeName: string;
  items: WimmelItem[];
  targetIndices: number[];
}

export function generateWimmelbildScene(seed: string): WimmelScene {
  const rng = mulberry32(hashSeed(`${seed}-wimmel`));
  const theme = WIMMEL_THEMES[Math.floor(rng() * WIMMEL_THEMES.length)];
  const shuffledEmojis = shuffleDet(theme.emojis, rng).slice(0, 36);

  const items: WimmelItem[] = shuffledEmojis.map((emoji, idx) => {
    const row = Math.floor(idx / 6);
    const col = idx % 6;
    return {
      id: idx,
      emoji,
      x: col * (100 / 6) + 8 + (rng() - 0.5) * 4,
      y: row * (100 / 6) + 8 + (rng() - 0.5) * 4,
      rot: Math.round((rng() - 0.5) * 32),
      scale: Number((0.92 + rng() * 0.24).toFixed(2)),
    };
  });

  const targetIndices = shuffleDet(
    Array.from({ length: 36 }, (_, i) => i),
    rng,
  ).slice(0, 5);

  return {
    themeName: theme.name,
    items,
    targetIndices,
  };
}

export interface SdsQuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
}

export function generateQuizSet(seed: string): SdsQuizQuestion[] {
  const rng = mulberry32(hashSeed(`${seed}-sds-quiz`));
  const pool: SdsQuizQuestion[] = [];
  for (const q of MILLIONAIRE_QUESTIONS) {
    pool.push({
      id: q.id,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
    });
  }
  for (const q of TRIVIA_QUESTIONS) {
    if (q.options.length === 4 && (q.ageGroup === 'age10' || q.ageGroup === 'age14' || q.ageGroup === 'adult')) {
      pool.push({
        id: q.id,
        question: q.question,
        options: [q.options[0], q.options[1], q.options[2], q.options[3]],
        correctIndex: q.correctIndex,
      });
    }
  }
  return shuffleDet(pool, rng).slice(0, 5);
}

export interface SkillTargetSpec {
  id: number;
  x: number; // 10..86%
  y: number; // 12..84%
  kind: 'star' | 'gem' | 'bomb';
  points: number;
}

export function generateSkillTargets(seed: string): SkillTargetSpec[] {
  const rng = mulberry32(hashSeed(`${seed}-skill`));
  const list: SkillTargetSpec[] = [];
  for (let i = 0; i < 24; i += 1) {
    const roll = rng();
    const kind: SkillTargetSpec['kind'] = roll < 0.2 ? 'bomb' : roll < 0.45 ? 'gem' : 'star';
    list.push({
      id: i,
      x: Math.round(10 + rng() * 76),
      y: Math.round(12 + rng() * 70),
      kind,
      points: kind === 'bomb' ? -2 : kind === 'gem' ? 2 : 1,
    });
  }
  return list;
}

export function generateReactionDelays(seed: string): number[] {
  const rng = mulberry32(hashSeed(`${seed}-react`));
  return Array.from({ length: 3 }, () => Math.round(1700 + rng() * 2500));
}

export function generateMemorySequence(seed: string): number[] {
  const rng = mulberry32(hashSeed(`${seed}-mem`));
  return Array.from({ length: 8 }, () => Math.floor(rng() * 4));
}

export function generateEstimateSet(seed: string): EstimateQuestion[] {
  const rng = mulberry32(hashSeed(`${seed}-est`));
  return shuffleDet(ESTIMATE_QUESTIONS, rng).slice(0, 3);
}

export interface MathProblem {
  prompt: string;
  options: [number, number, number, number];
  correctIndex: number;
}

export function generateMathProblems(seed: string): MathProblem[] {
  const rng = mulberry32(hashSeed(`${seed}-math`));
  const problems: MathProblem[] = [];

  for (let i = 0; i < 25; i += 1) {
    const op = Math.floor(rng() * 3); // 0 +, 1 -, 2 *
    let a = 0;
    let b = 0;
    let ans = 0;
    let sym = '+';
    if (op === 0) {
      a = 6 + Math.floor(rng() * 35);
      b = 5 + Math.floor(rng() * 30);
      ans = a + b;
      sym = '+';
    } else if (op === 1) {
      a = 18 + Math.floor(rng() * 42);
      b = 5 + Math.floor(rng() * (a - 6));
      ans = a - b;
      sym = '−';
    } else {
      a = 2 + Math.floor(rng() * 9);
      b = 3 + Math.floor(rng() * 9);
      ans = a * b;
      sym = '×';
    }

    const wrongSet = new Set<number>();
    while (wrongSet.size < 3) {
      const delta = (Math.floor(rng() * 9) + 1) * (rng() < 0.5 ? -1 : 1);
      const cand = ans + delta;
      if (cand >= 0 && cand !== ans) wrongSet.add(cand);
    }
    const opts = shuffleDet([ans, ...Array.from(wrongSet)], rng);
    problems.push({
      prompt: `${a} ${sym} ${b} = ?`,
      options: [opts[0], opts[1], opts[2], opts[3]],
      correctIndex: opts.indexOf(ans),
    });
  }
  return problems;
}

export interface StroopItem {
  wordLabel: string;
  inkColorIdx: number;
  inkHex: string;
}

export function generateStroopItems(seed: string): StroopItem[] {
  const rng = mulberry32(hashSeed(`${seed}-stroop`));
  const items: StroopItem[] = [];
  for (let i = 0; i < 28; i += 1) {
    const wordIdx = Math.floor(rng() * STROOP_COLORS.length);
    let inkIdx = Math.floor(rng() * STROOP_COLORS.length);
    if (inkIdx === wordIdx) inkIdx = (inkIdx + 1 + Math.floor(rng() * 3)) % STROOP_COLORS.length;
    items.push({
      wordLabel: STROOP_COLORS[wordIdx].label,
      inkColorIdx: inkIdx,
      inkHex: STROOP_COLORS[inkIdx].hex,
    });
  }
  return items;
}

export interface AnagramItem {
  word: string;
  emoji: string;
  scrambled: string[];
}

export function generateAnagramSet(seed: string): AnagramItem[] {
  const rng = mulberry32(hashSeed(`${seed}-anag`));
  return shuffleDet(ANAGRAM_WORDS, rng)
    .slice(0, 5)
    .map((entry) => {
      const letters = entry.word.split('');
      let scrambled = shuffleDet(letters, rng);
      if (scrambled.join('') === entry.word) {
        scrambled = [...letters.slice(1), letters[0]];
      }
      return { word: entry.word, emoji: entry.emoji, scrambled };
    });
}

// ---------- Score Comparison & Matchball ----------

export function compareMiniGameScores(
  gameId: MiniGameId,
  myScore: number,
  myTimeMs: number,
  oppScore: number,
  oppTimeMs: number,
): 'me' | 'opp' | 'draw' {
  const lower = Boolean(MINI_GAME_META[gameId].lowerIsBetter);
  if (myScore !== oppScore) {
    if (lower) return myScore < oppScore ? 'me' : 'opp';
    return myScore > oppScore ? 'me' : 'opp';
  }
  if (myTimeMs !== oppTimeMs) {
    return myTimeMs < oppTimeMs ? 'me' : 'opp';
  }
  return 'draw';
}

export function isMatchball(
  myTotal: number,
  oppTotal: number,
  nextPoints: number,
  threshold: number,
): { me: boolean; opp: boolean } {
  return {
    me: myTotal < threshold && myTotal + nextPoints >= threshold,
    opp: oppTotal < threshold && oppTotal + nextPoints >= threshold,
  };
}
