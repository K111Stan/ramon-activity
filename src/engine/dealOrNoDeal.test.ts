import { describe, expect, it } from 'vitest';
import {
  calculateBankerOffer,
  DEAL_VALUES,
  generateBriefcases,
  getRemainingToOpen,
  getTargetOpenedForRound,
  ROUND_OPEN_COUNTS,
} from './dealOrNoDeal';

describe('dealOrNoDeal engine', () => {
  it('generates deterministic 16 briefcases containing all unique values', () => {
    const c1 = generateBriefcases('DEAL42');
    const c2 = generateBriefcases('DEAL42');
    const c3 = generateBriefcases('OTHER9');

    expect(c1).toEqual(c2);
    expect(c1.map((c) => c.value)).not.toEqual(c3.map((c) => c.value));
    expect(c1).toHaveLength(16);
    expect(c1.map((c) => c.number)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));

    const sortedVals = [...c1.map((c) => c.value)].sort((a, b) => a - b);
    expect(sortedVals).toEqual([...DEAL_VALUES]);
  });

  it('tracks round open counts totaling 14 (leaving 2 cases for the final)', () => {
    expect(ROUND_OPEN_COUNTS.reduce((a, b) => a + b, 0)).toBe(14);
    expect(getTargetOpenedForRound(0)).toBe(4);
    expect(getTargetOpenedForRound(1)).toBe(8);
    expect(getTargetOpenedForRound(4)).toBe(14);

    expect(getRemainingToOpen(0, 0)).toBe(4);
    expect(getRemainingToOpen(2, 0)).toBe(2);
    expect(getRemainingToOpen(4, 0)).toBe(0);
    expect(getRemainingToOpen(4, 1)).toBe(4);
  });

  it('scales and rounds banker offers cleanly across rounds', () => {
    const cases = generateBriefcases('BANK1');
    const offer0 = calculateBankerOffer(cases, 0);
    const offer4 = calculateBankerOffer(cases, 4);
    expect(offer0).toBeGreaterThan(0);
    expect(offer4).toBeGreaterThan(offer0);

    // Low remaining cases round to nearest 10 (min 1)
    const lowCases = [
      { number: 1, value: 100, opened: false },
      { number: 2, value: 200, opened: false },
    ];
    expect(calculateBankerOffer(lowCases, 4)).toBe(140); // avg 150 * 0.96 = 144 -> 140
  });
});
