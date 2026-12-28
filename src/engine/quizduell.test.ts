import { describe, expect, it } from 'vitest';
import {
  computeQuizScores,
  getOfferedCategories,
  pickQuestionsForCategory,
  QUESTIONS_PER_ROUND,
} from './quizduell';

describe('quizduell engine', () => {
  it('deterministically offers 3 distinct categories per round', () => {
    const c1 = getOfferedCategories('ROOM1', 0, []);
    const c2 = getOfferedCategories('ROOM1', 0, []);
    expect(c1).toEqual(c2);
    expect(c1).toHaveLength(3);
    expect(new Set(c1).size).toBe(3);

    const next = getOfferedCategories('ROOM1', 1, c1);
    expect(next).toHaveLength(3);
    expect(next.every((c) => !c1.includes(c))).toBe(true);
  });

  it('picks 3 distinct deterministic questions for a category and falls back gracefully', () => {
    const q1 = pickQuestionsForCategory('nature', 'age10', [], 'QUIZ42');
    const q2 = pickQuestionsForCategory('nature', 'age10', [], 'QUIZ42');
    expect(q1.map((q) => q.id)).toEqual(q2.map((q) => q.id));
    expect(q1).toHaveLength(QUESTIONS_PER_ROUND);
    expect(new Set(q1.map((q) => q.id)).size).toBe(QUESTIONS_PER_ROUND);

    // Exhausted usedIds still returns 3 questions via fallback
    const usedAll = q1.map((q) => q.id);
    const qMore = pickQuestionsForCategory('nature', 'age10', usedAll, 'QUIZ42');
    expect(qMore).toHaveLength(QUESTIONS_PER_ROUND);
    expect(new Set(qMore.map((q) => q.id)).size).toBe(QUESTIONS_PER_ROUND);
  });

  it('computes scores and winner correctly', () => {
    expect(computeQuizScores({ '0-0': true, '0-1': false }, { '0-0': true, '0-1': true })).toEqual({
      myScore: 1,
      oppScore: 2,
      winner: 'opp',
    });
    expect(computeQuizScores({ '0-0': true }, { '0-0': true })).toEqual({
      myScore: 1,
      oppScore: 1,
      winner: 'draw',
    });
    expect(computeQuizScores({ '0-0': true, '0-1': true }, { '0-0': false })).toEqual({
      myScore: 2,
      oppScore: 0,
      winner: 'me',
    });
  });
});
