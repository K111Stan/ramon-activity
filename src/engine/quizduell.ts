import {
  TRIVIA_AGE_ORDER,
  TRIVIA_CATEGORIES,
  TRIVIA_QUESTIONS,
  type TriviaAgeGroup,
  type TriviaCategoryId,
  type TriviaQuestion,
} from '../data/triviaQuestions';
import { hashSeed, mulberry32 } from './wordblitz';

export const TOTAL_ROUNDS = 6;
export const QUESTIONS_PER_ROUND = 3;

export const QUIZ_AGE_OPTIONS: TriviaAgeGroup[] = ['age6', 'age10', 'age14', 'adult'];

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
 * Deterministically offers 3 categories for a Quizduell round.
 * Prefers categories that have not been played yet.
 */
export function getOfferedCategories(
  seed: string,
  roundIdx: number,
  usedCategories: TriviaCategoryId[] = [],
): TriviaCategoryId[] {
  const rng = mulberry32(hashSeed(`${seed}-cat-r${roundIdx}`));
  const allIds = TRIVIA_CATEGORIES.map((c) => c.id);
  const usedSet = new Set(usedCategories);
  const unused = shuffleDet(allIds.filter((id) => !usedSet.has(id)), rng);
  const used = shuffleDet(allIds.filter((id) => usedSet.has(id)), rng);
  return [...unused, ...used].slice(0, 3);
}

/**
 * Picks 3 distinct questions for a category and age group.
 * Gracefully falls back to adjacent age groups if fewer than 3 unused questions remain.
 */
export function pickQuestionsForCategory(
  categoryId: TriviaCategoryId,
  ageGroup: TriviaAgeGroup,
  usedIds: string[],
  seed: string,
): TriviaQuestion[] {
  const rng = mulberry32(hashSeed(`${seed}-${categoryId}-${ageGroup}-${usedIds.length}`));
  const usedSet = new Set(usedIds);
  const picked: TriviaQuestion[] = [];
  const pickedIds = new Set<string>();

  const tryAdd = (pool: TriviaQuestion[]) => {
    for (const q of shuffleDet(pool, rng)) {
      if (picked.length >= QUESTIONS_PER_ROUND) break;
      if (pickedIds.has(q.id)) continue;
      picked.push(q);
      pickedIds.add(q.id);
    }
  };

  // 1. Exact category + ageGroup, unused
  tryAdd(
    TRIVIA_QUESTIONS.filter(
      (q) => q.category === categoryId && q.ageGroup === ageGroup && !usedSet.has(q.id),
    ),
  );

  // 2. Adjacent age groups in the same category, unused
  if (picked.length < QUESTIONS_PER_ROUND) {
    const idx = TRIVIA_AGE_ORDER.indexOf(ageGroup);
    const orderedAges = [...TRIVIA_AGE_ORDER].sort(
      (a, b) => Math.abs(TRIVIA_AGE_ORDER.indexOf(a) - idx) - Math.abs(TRIVIA_AGE_ORDER.indexOf(b) - idx),
    );
    for (const age of orderedAges) {
      if (picked.length >= QUESTIONS_PER_ROUND) break;
      tryAdd(
        TRIVIA_QUESTIONS.filter(
          (q) => q.category === categoryId && q.ageGroup === age && !usedSet.has(q.id),
        ),
      );
    }
  }

  // 3. Fallback: allow reusing exact category + ageGroup if exhausted
  if (picked.length < QUESTIONS_PER_ROUND) {
    tryAdd(TRIVIA_QUESTIONS.filter((q) => q.category === categoryId && q.ageGroup === ageGroup));
  }

  // 4. Ultimate fallback: any question in same category
  if (picked.length < QUESTIONS_PER_ROUND) {
    tryAdd(TRIVIA_QUESTIONS.filter((q) => q.category === categoryId));
  }

  return picked;
}

export function getQuestionById(id: string): TriviaQuestion | undefined {
  return TRIVIA_QUESTIONS.find((q) => q.id === id);
}

export interface QuizScoreResult {
  myScore: number;
  oppScore: number;
  winner: 'me' | 'opp' | 'draw';
}

export function computeQuizScores(
  myAnswers: Record<string, boolean>,
  oppAnswers: Record<string, boolean>,
): QuizScoreResult {
  const myScore = Object.values(myAnswers).filter(Boolean).length;
  const oppScore = Object.values(oppAnswers).filter(Boolean).length;
  const winner = myScore > oppScore ? 'me' : oppScore > myScore ? 'opp' : 'draw';
  return { myScore, oppScore, winner };
}
