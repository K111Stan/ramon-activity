import { MILLIONAIRE_QUESTIONS, type MillionaireQuestion, type MillionaireTier } from '../data/millionaireQuestions';
import { TRIVIA_QUESTIONS, type TriviaQuestion } from '../data/triviaQuestions';
import { hashSeed, mulberry32 } from './wordblitz';

export type MillionaireMode = 'classic' | 'kids';

export const MONEY_LADDER = [
  50, 100, 200, 300, 500,
  1000, 2000, 4000, 8000, 16000,
  32000, 64000, 125000, 500000, 1000000,
] as const;

export const SAFETY_LEVEL_INDICES = [4, 9] as const; // 500 € & 16.000 €

export function formatEuro(amount: number): string {
  return `${amount.toLocaleString('de-DE')} €`;
}

export function getTierForLevel(levelIdx: number): MillionaireTier {
  if (levelIdx < 5) return 'easy';
  if (levelIdx < 10) return 'medium';
  return 'hard';
}

export function getGuaranteedAmount(levelIdx: number): number {
  if (levelIdx > SAFETY_LEVEL_INDICES[1]) return MONEY_LADDER[SAFETY_LEVEL_INDICES[1]];
  if (levelIdx > SAFETY_LEVEL_INDICES[0]) return MONEY_LADDER[SAFETY_LEVEL_INDICES[0]];
  return 0;
}

export function getWalkAwayAmount(levelIdx: number): number {
  if (levelIdx <= 0) return 0;
  return MONEY_LADDER[Math.min(levelIdx - 1, MONEY_LADDER.length - 1)];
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

function triviaToMillionaire(q: TriviaQuestion, tier: MillionaireTier): MillionaireQuestion | null {
  if (q.options.length !== 4 || q.correctIndex < 0 || q.correctIndex > 3) return null;
  const correctIdx = q.correctIndex as 0 | 1 | 2 | 3;
  return {
    id: `tr-${q.id}`,
    tier,
    question: q.question,
    options: [q.options[0], q.options[1], q.options[2], q.options[3]],
    correctIndex: correctIdx,
    hint: `Unser Experte meint: Denkt gut über „${q.options[correctIdx]}“ nach.`,
    explanation: q.funFact,
  };
}

export interface MillionaireDeck {
  questions: MillionaireQuestion[];
  swaps: Record<MillionaireTier, MillionaireQuestion[]>;
}

/**
 * Builds a deterministic 15-question ladder (5 easy, 5 medium, 5 hard) plus swap reserves.
 */
export function buildMillionaireDeck(seed: string, mode: MillionaireMode): MillionaireDeck {
  const rng = mulberry32(hashSeed(`${seed}-${mode}-wwm`));

  const easyPool: MillionaireQuestion[] = [];
  const mediumPool: MillionaireQuestion[] = [];
  const hardPool: MillionaireQuestion[] = [];

  if (mode === 'kids') {
    for (const q of TRIVIA_QUESTIONS) {
      if (q.ageGroup === 'age10' || q.ageGroup === 'age6') {
        const conv = triviaToMillionaire(q, 'easy');
        if (conv) easyPool.push(conv);
      } else if (q.ageGroup === 'age14') {
        const conv = triviaToMillionaire(q, 'medium');
        if (conv) mediumPool.push(conv);
      }
    }
    // Mix curated easy WWM questions into medium/hard for kids up to 1.000.000 €
    for (const q of MILLIONAIRE_QUESTIONS) {
      if (q.tier === 'easy') mediumPool.push({ ...q, tier: 'medium' });
      if (q.tier === 'medium') hardPool.push({ ...q, tier: 'hard' });
    }
  } else {
    for (const q of MILLIONAIRE_QUESTIONS) {
      if (q.tier === 'easy') easyPool.push(q);
      else if (q.tier === 'medium') mediumPool.push(q);
      else hardPool.push(q);
    }
    // Add adult 4-option trivia questions as extra variety/swap buffer
    for (const q of TRIVIA_QUESTIONS) {
      if (q.ageGroup === 'adult') {
        const conv = triviaToMillionaire(q, 'medium');
        if (conv) mediumPool.push(conv);
      }
    }
  }

  const dedupe = (list: MillionaireQuestion[]) => {
    const seen = new Set<string>();
    return list.filter((q) => {
      if (seen.has(q.id)) return false;
      seen.add(q.id);
      return true;
    });
  };

  const sEasy = shuffleDet(dedupe(easyPool), rng);
  const sMed = shuffleDet(dedupe(mediumPool), rng);
  const sHard = shuffleDet(dedupe(hardPool), rng);

  const questions: MillionaireQuestion[] = [
    ...sEasy.slice(0, 5),
    ...sMed.slice(0, 5),
    ...sHard.slice(0, 5),
  ];

  return {
    questions,
    swaps: {
      easy: sEasy.slice(5),
      medium: sMed.slice(5),
      hard: sHard.slice(5),
    },
  };
}

/**
 * Deterministically picks 2 distinct wrong option indices to eliminate (50:50 lifeline).
 */
export function computeFiftyFifty(correctIndex: number, seed: string): number[] {
  const rng = mulberry32(hashSeed(`${seed}-5050`));
  const wrong = [0, 1, 2, 3].filter((i) => i !== correctIndex);
  return shuffleDet(wrong, rng).slice(0, 2);
}

/**
 * Generates an audience poll summing to exactly 100%, with 0% for eliminated options.
 * Higher levels are slightly less certain than easy levels.
 */
export function computeAudiencePoll(
  correctIndex: number,
  levelIdx: number,
  eliminated: number[],
  seed: string,
): number[] {
  const rng = mulberry32(hashSeed(`${seed}-aud-${levelIdx}`));
  const elimSet = new Set(eliminated);
  const active = [0, 1, 2, 3].filter((i) => !elimSet.has(i));
  const result = [0, 0, 0, 0];

  if (active.length === 0) return result;
  if (active.length === 1) {
    result[active[0]] = 100;
    return result;
  }

  // Easy levels: 60–82%, medium: 46–68%, hard: 34–54%
  const baseMin = levelIdx < 5 ? 60 : levelIdx < 10 ? 46 : 34;
  const baseSpan = 22;
  const correctShare = Math.min(88, Math.round(baseMin + rng() * baseSpan));
  result[correctIndex] = correctShare;

  const others = active.filter((i) => i !== correctIndex);
  let remaining = 100 - correctShare;
  const weights = others.map(() => 0.5 + rng());
  const weightSum = weights.reduce((a, b) => a + b, 0);

  others.forEach((idx, pos) => {
    if (pos === others.length - 1) {
      result[idx] = remaining;
    } else {
      const share = Math.round(((100 - correctShare) * weights[pos]) / weightSum);
      const clamped = Math.max(0, Math.min(remaining, share));
      result[idx] = clamped;
      remaining -= clamped;
    }
  });

  return result;
}
