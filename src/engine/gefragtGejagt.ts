import { MILLIONAIRE_QUESTIONS } from '../data/millionaireQuestions';
import { TRIVIA_QUESTIONS, type TriviaQuestion } from '../data/triviaQuestions';
import { hashSeed, mulberry32 } from './wordblitz';

export type ChaseMode = 'duel' | 'coop';
export type ChaseDifficulty = 'family' | 'classic';

export interface ChaseQuestion {
  id: string;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
}

export interface ChaseOffer {
  id: 'low' | 'mid' | 'high';
  label: string;
  amount: number;
  startPos: number; // Candidate position on 0..7 board (Chaser starts at 0)
}

export type ChaseStepOutcome = 'continue' | 'safe' | 'caught';

export const CHASE_BOARD_STEPS = 7;
export const CASHBUILDER_STEP_VALUE = 500;
export const CASHBUILDER_SECONDS = 45;
export const FINALE_SECONDS = 60;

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

function reduceToThreeOptions(
  id: string,
  question: string,
  options: string[],
  correctIndex: number,
  explanation: string,
  rng: () => number,
): ChaseQuestion | null {
  if (options.length < 3 || correctIndex < 0 || correctIndex >= options.length) return null;

  let chosen: string[];
  let nextCorrectIdx: number;

  if (options.length === 3) {
    chosen = [...options];
    nextCorrectIdx = correctIndex;
  } else {
    const wrongIndices = options
      .map((_, i) => i)
      .filter((i) => i !== correctIndex);
    const keepWrong = shuffleDet(wrongIndices, rng).slice(0, 2);
    const kept = [correctIndex, ...keepWrong].sort((a, b) => a - b);
    chosen = kept.map((i) => options[i]);
    nextCorrectIdx = kept.indexOf(correctIndex);
  }

  return {
    id,
    question,
    options: [chosen[0], chosen[1], chosen[2]],
    correctIndex: nextCorrectIdx as 0 | 1 | 2,
    explanation,
  };
}

function triviaMatchesDifficulty(q: TriviaQuestion, difficulty: ChaseDifficulty): boolean {
  if (difficulty === 'family') {
    return q.ageGroup === 'age10' || q.ageGroup === 'age14' || q.ageGroup === 'age6';
  }
  return q.ageGroup === 'adult' || q.ageGroup === 'age14';
}

/**
 * Deterministically builds a large shuffled deck of 3-option TV-style questions
 * for Cashbuilder, Chase Board, and Finale rounds.
 */
export function buildChaseDeck(seed: string, difficulty: ChaseDifficulty): ChaseQuestion[] {
  const rng = mulberry32(hashSeed(`${seed}-${difficulty}-gg`));
  const items: ChaseQuestion[] = [];
  const seen = new Set<string>();

  for (const q of MILLIONAIRE_QUESTIONS) {
    if (difficulty === 'family' && q.tier === 'hard') continue;
    const conv = reduceToThreeOptions(`wwm-${q.id}`, q.question, q.options, q.correctIndex, q.explanation, rng);
    if (conv && !seen.has(conv.id)) {
      seen.add(conv.id);
      items.push(conv);
    }
  }

  for (const q of TRIVIA_QUESTIONS) {
    if (!triviaMatchesDifficulty(q, difficulty)) continue;
    const conv = reduceToThreeOptions(`tr-${q.id}`, q.question, q.options, q.correctIndex, q.funFact, rng);
    if (conv && !seen.has(conv.id)) {
      seen.add(conv.id);
      items.push(conv);
    }
  }

  return shuffleDet(items, rng);
}

/**
 * Builds the 3 classic Gefragt-Gejagt offers based on the Cashbuilder total.
 */
export function buildChaseOffers(cashbuilderAmount: number): ChaseOffer[] {
  const base = Math.max(0, cashbuilderAmount);
  const lowAmount = Math.max(500, Math.round((base * 0.5) / 500) * 500);
  const midAmount = Math.max(500, base);
  const highAmount = Math.max(2000, base * 2);

  return [
    { id: 'low', label: 'Sicherheits-Angebot', amount: lowAmount, startPos: 4 },
    { id: 'mid', label: 'Erspieltes Geld', amount: midAmount, startPos: 3 },
    { id: 'high', label: 'Risiko-Angebot', amount: highAmount, startPos: 2 },
  ];
}

/**
 * Advances candidate & chaser positions after a simultaneous Chase question.
 */
export function resolveChaseStep(
  playerPos: number,
  chaserPos: number,
  playerCorrect: boolean,
  chaserCorrect: boolean,
): { nextPlayerPos: number; nextChaserPos: number; outcome: ChaseStepOutcome } {
  const nextPlayerPos = playerPos + (playerCorrect ? 1 : 0);
  const nextChaserPos = chaserPos + (chaserCorrect ? 1 : 0);

  if (nextChaserPos >= nextPlayerPos) {
    return { nextPlayerPos, nextChaserPos, outcome: 'caught' };
  }
  if (nextPlayerPos >= CHASE_BOARD_STEPS) {
    return { nextPlayerPos, nextChaserPos, outcome: 'safe' };
  }
  return { nextPlayerPos, nextChaserPos, outcome: 'continue' };
}

/**
 * Deterministic AI Chaser answer for Koop mode (default ~74% accuracy).
 */
export function simulateAiChaserCorrect(seed: string, qIndex: number, accuracy = 0.74): boolean {
  const rng = mulberry32(hashSeed(`${seed}-ai-chaser-${qIndex}`));
  return rng() < accuracy;
}
