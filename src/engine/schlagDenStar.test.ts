import { describe, expect, it } from 'vitest';
import {
  buildSdsPlaylist,
  compareMiniGameScores,
  generateAnagramSet,
  generateEstimateSet,
  generateMathProblems,
  generateMemorySequence,
  generateQuizSet,
  generateReactionDelays,
  generateSkillTargets,
  generateStroopItems,
  generateWimmelbildScene,
  getWinThreshold,
  isMatchball,
} from './schlagDenStar';

describe('schlagDenStar engine', () => {
  it('computes escalating win thresholds correctly', () => {
    expect(getWinThreshold(5)).toBe(8);
    expect(getWinThreshold(7)).toBe(15);
    expect(getWinThreshold(9)).toBe(23);
  });

  it('builds deterministic playlists always containing wimmelbild, quiz, and skill_target', () => {
    const p1 = buildSdsPlaylist('SDS42', 5);
    const p2 = buildSdsPlaylist('SDS42', 5);
    expect(p1).toEqual(p2);
    expect(p1).toHaveLength(5);
    expect(p1).toContain('wimmelbild');
    expect(p1).toContain('quiz');
    expect(p1).toContain('skill_target');
    expect(new Set(p1).size).toBe(5);
  });

  it('generates valid deterministic data for all 9 mini-games', () => {
    const w = generateWimmelbildScene('S1');
    expect(w.items).toHaveLength(36);
    expect(w.targetIndices).toHaveLength(5);
    expect(new Set(w.targetIndices).size).toBe(5);

    const q = generateQuizSet('S1');
    expect(q).toHaveLength(5);
    q.forEach((item) => expect(item.options).toHaveLength(4));

    const sk = generateSkillTargets('S1');
    expect(sk.length).toBeGreaterThanOrEqual(20);

    const rd = generateReactionDelays('S1');
    expect(rd).toHaveLength(3);
    rd.forEach((d) => {
      expect(d).toBeGreaterThanOrEqual(1700);
      expect(d).toBeLessThanOrEqual(4200);
    });

    expect(generateMemorySequence('S1')).toHaveLength(8);
    expect(generateEstimateSet('S1')).toHaveLength(3);

    const mp = generateMathProblems('S1');
    expect(mp).toHaveLength(25);
    mp.forEach((p) => {
      expect(p.correctIndex).toBeGreaterThanOrEqual(0);
      expect(p.correctIndex).toBeLessThan(4);
    });

    const st = generateStroopItems('S1');
    expect(st.length).toBeGreaterThanOrEqual(25);

    const an = generateAnagramSet('S1');
    expect(an).toHaveLength(5);
    an.forEach((a) => {
      expect(a.scrambled.join('')).not.toBe(a.word);
      expect([...a.scrambled].sort().join('')).toBe(a.word.split('').sort().join(''));
    });
  });

  it('compares mini-game scores with tie-break and detects matchball', () => {
    expect(compareMiniGameScores('quiz', 4, 12000, 3, 9000)).toBe('me');
    expect(compareMiniGameScores('quiz', 4, 9000, 4, 12000)).toBe('me');
    expect(compareMiniGameScores('reaction', 850, 0, 1020, 0)).toBe('me');
    expect(compareMiniGameScores('estimate', 40, 0, 22, 0)).toBe('opp');
    expect(compareMiniGameScores('math', 10, 25000, 10, 25000)).toBe('draw');

    expect(isMatchball(5, 3, 3, 8)).toEqual({ me: true, opp: false });
    expect(isMatchball(6, 6, 4, 8)).toEqual({ me: true, opp: true });
    expect(isMatchball(8, 2, 4, 8)).toEqual({ me: false, opp: false });
  });
});
