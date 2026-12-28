import { describe, expect, it } from 'vitest';
import {
  buildMillionaireDeck,
  computeAudiencePoll,
  computeFiftyFifty,
  formatEuro,
  getGuaranteedAmount,
  getTierForLevel,
  getWalkAwayAmount,
  MONEY_LADDER,
} from './millionaire';

describe('millionaire engine', () => {
  it('computes money ladder, tiers, safety nets, and walk-away amounts correctly', () => {
    expect(MONEY_LADDER).toHaveLength(15);
    expect(MONEY_LADDER[14]).toBe(1000000);
    expect(formatEuro(16000)).toContain('16');
    expect(formatEuro(16000)).toContain('€');

    expect(getTierForLevel(0)).toBe('easy');
    expect(getTierForLevel(4)).toBe('easy');
    expect(getTierForLevel(5)).toBe('medium');
    expect(getTierForLevel(9)).toBe('medium');
    expect(getTierForLevel(10)).toBe('hard');
    expect(getTierForLevel(14)).toBe('hard');

    expect(getGuaranteedAmount(0)).toBe(0);
    expect(getGuaranteedAmount(4)).toBe(0);
    expect(getGuaranteedAmount(5)).toBe(500);
    expect(getGuaranteedAmount(9)).toBe(500);
    expect(getGuaranteedAmount(10)).toBe(16000);
    expect(getGuaranteedAmount(14)).toBe(16000);

    expect(getWalkAwayAmount(0)).toBe(0);
    expect(getWalkAwayAmount(1)).toBe(50);
    expect(getWalkAwayAmount(5)).toBe(500);
  });

  it('builds deterministic 15-question decks with swap reserves for classic and kids modes', () => {
    const c1 = buildMillionaireDeck('WWM123', 'classic');
    const c2 = buildMillionaireDeck('WWM123', 'classic');
    expect(c1.questions.map((q) => q.id)).toEqual(c2.questions.map((q) => q.id));
    expect(c1.questions).toHaveLength(15);
    expect(new Set(c1.questions.map((q) => q.id)).size).toBe(15);
    expect(c1.swaps.easy.length).toBeGreaterThan(0);
    expect(c1.swaps.medium.length).toBeGreaterThan(0);
    expect(c1.swaps.hard.length).toBeGreaterThan(0);

    const k1 = buildMillionaireDeck('WWM123', 'kids');
    expect(k1.questions).toHaveLength(15);
    expect(new Set(k1.questions.map((q) => q.id)).size).toBe(15);
  });

  it('eliminates 2 distinct wrong options with 50:50 lifeline', () => {
    const elim = computeFiftyFifty(2, 'test-seed');
    expect(elim).toHaveLength(2);
    expect(new Set(elim).size).toBe(2);
    expect(elim).not.toContain(2);
  });

  it('produces audience polls summing to exactly 100 and honoring eliminated options', () => {
    const full = computeAudiencePoll(1, 2, [], 'seed-a');
    expect(full).toHaveLength(4);
    expect(full.reduce((a, b) => a + b, 0)).toBe(100);

    const after5050 = computeAudiencePoll(3, 11, [0, 2], 'seed-b');
    expect(after5050[0]).toBe(0);
    expect(after5050[2]).toBe(0);
    expect(after5050.reduce((a, b) => a + b, 0)).toBe(100);
  });
});
