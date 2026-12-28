import { hashSeed, mulberry32 } from './wordblitz';

export const DEAL_VALUES = [
  1, 5, 10, 25, 50, 100, 250, 500,
  1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000,
] as const;

/** Number of cases to open in each of the 5 rounds (sum = 14, leaving 2 cases). */
export const ROUND_OPEN_COUNTS = [4, 4, 3, 2, 1] as const;

const ROUND_BANK_FACTORS = [0.56, 0.68, 0.78, 0.88, 0.96] as const;

export interface Briefcase {
  number: number; // 1..16
  value: number;
  opened: boolean;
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
 * Deterministically assigns the 16 Euro values to briefcases 1..16.
 */
export function generateBriefcases(seed: string): Briefcase[] {
  const rng = mulberry32(hashSeed(`${seed}-dnd-cases`));
  const shuffledValues = shuffleDet([...DEAL_VALUES], rng);
  return shuffledValues.map((value, idx) => ({
    number: idx + 1,
    value,
    opened: false,
  }));
}

/**
 * Calculates the Banker's offer from all unopened briefcases (including the team's own).
 */
export function calculateBankerOffer(cases: Briefcase[], roundIdx: number): number {
  const unopened = cases.filter((c) => !c.opened);
  if (unopened.length === 0) return 1;
  const avg = unopened.reduce((sum, c) => sum + c.value, 0) / unopened.length;
  const factor = ROUND_BANK_FACTORS[Math.min(Math.max(0, roundIdx), ROUND_BANK_FACTORS.length - 1)] ?? 0.92;
  const raw = avg * factor;

  let rounded: number;
  if (raw < 500) {
    rounded = Math.round(raw / 10) * 10;
  } else if (raw < 5000) {
    rounded = Math.round(raw / 50) * 50;
  } else {
    rounded = Math.round(raw / 500) * 500;
  }

  return Math.max(1, rounded);
}

/**
 * Cumulative number of cases opened when completing round `roundIdx`.
 */
export function getTargetOpenedForRound(roundIdx: number): number {
  let sum = 0;
  for (let i = 0; i <= roundIdx && i < ROUND_OPEN_COUNTS.length; i += 1) {
    sum += ROUND_OPEN_COUNTS[i];
  }
  return sum;
}

/**
 * Remaining cases that must be opened before the Banker calls in `roundIdx`.
 */
export function getRemainingToOpen(openedCount: number, roundIdx: number): number {
  return Math.max(0, getTargetOpenedForRound(roundIdx) - openedCount);
}
