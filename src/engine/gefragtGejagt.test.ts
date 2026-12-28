import { describe, expect, it } from 'vitest';
import {
  buildChaseDeck,
  buildChaseOffers,
  CHASE_BOARD_STEPS,
  resolveChaseStep,
  simulateAiChaserCorrect,
} from './gefragtGejagt';

describe('gefragtGejagt engine', () => {
  it('builds deterministic 3-option question decks for family and classic modes', () => {
    const d1 = buildChaseDeck('CHASE42', 'family');
    const d2 = buildChaseDeck('CHASE42', 'family');
    expect(d1.map((q) => q.id)).toEqual(d2.map((q) => q.id));
    expect(d1.length).toBeGreaterThan(40);
    for (const q of d1) {
      expect(q.options).toHaveLength(3);
      expect([0, 1, 2]).toContain(q.correctIndex);
    }

    const dc = buildChaseDeck('CHASE42', 'classic');
    expect(dc.length).toBeGreaterThan(40);
    expect(dc.map((q) => q.id)).not.toEqual(d1.map((q) => q.id));
  });

  it('builds low, mid, and high chase offers properly', () => {
    const offers = buildChaseOffers(3000);
    expect(offers).toHaveLength(3);
    expect(offers[0]).toMatchObject({ id: 'low', amount: 1500, startPos: 4 });
    expect(offers[1]).toMatchObject({ id: 'mid', amount: 3000, startPos: 3 });
    expect(offers[2]).toMatchObject({ id: 'high', amount: 6000, startPos: 2 });

    const zeroOffers = buildChaseOffers(0);
    expect(zeroOffers[0].amount).toBe(500);
    expect(zeroOffers[1].amount).toBe(500);
    expect(zeroOffers[2].amount).toBe(2000);
  });

  it('resolves chase steps for continue, safe, and caught outcomes', () => {
    expect(resolveChaseStep(3, 0, true, false)).toEqual({
      nextPlayerPos: 4,
      nextChaserPos: 0,
      outcome: 'continue',
    });
    expect(resolveChaseStep(CHASE_BOARD_STEPS - 1, 3, true, true)).toEqual({
      nextPlayerPos: CHASE_BOARD_STEPS,
      nextChaserPos: 4,
      outcome: 'safe',
    });
    expect(resolveChaseStep(3, 2, false, true)).toEqual({
      nextPlayerPos: 3,
      nextChaserPos: 3,
      outcome: 'caught',
    });
  });

  it('simulates AI chaser deterministically', () => {
    const a = simulateAiChaserCorrect('SEED1', 3);
    const b = simulateAiChaserCorrect('SEED1', 3);
    expect(a).toBe(b);
    expect(typeof a).toBe('boolean');
  });
});
