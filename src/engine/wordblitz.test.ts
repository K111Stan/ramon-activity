import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  generateWordGrid,
  GRID_SIZE,
  isAdjacent,
  isPlausibleGermanWord,
  isValidGermanWord,
  isValidPath,
  parseWordList,
  scoreWordPath,
  type WordCell,
} from './wordblitz';

describe('wordblitz engine', () => {
  it('generates deterministic 4x4 grids with 2 DL, 1 TL, and 1 DW bonuses', () => {
    const g1 = generateWordGrid('BAER42', 1);
    const g2 = generateWordGrid('baer42', 1);
    const g3 = generateWordGrid('BAER42', 2);

    expect(g1).toEqual(g2);
    expect(g1).not.toEqual(g3);
    expect(g1).toHaveLength(GRID_SIZE);
    g1.forEach((row) => expect(row).toHaveLength(GRID_SIZE));

    const bonuses = g1.flat().map((c) => c.bonus);
    expect(bonuses.filter((b) => b === 'DL')).toHaveLength(2);
    expect(bonuses.filter((b) => b === 'TL')).toHaveLength(1);
    expect(bonuses.filter((b) => b === 'DW')).toHaveLength(1);
  });

  it('validates 8-directional adjacency and rejects reused/non-adjacent tiles', () => {
    expect(isAdjacent({ r: 1, c: 1 }, { r: 2, c: 2 })).toBe(true);
    expect(isAdjacent({ r: 1, c: 1 }, { r: 1, c: 1 })).toBe(false);
    expect(isAdjacent({ r: 0, c: 0 }, { r: 0, c: 2 })).toBe(false);

    expect(isValidPath([{ r: 0, c: 0 }])).toBe(false);
    expect(
      isValidPath([
        { r: 0, c: 0 },
        { r: 1, c: 1 },
        { r: 1, c: 2 },
      ]),
    ).toBe(true);
    expect(
      isValidPath([
        { r: 0, c: 0 },
        { r: 0, c: 1 },
        { r: 0, c: 0 },
      ]),
    ).toBe(false);
    expect(
      isValidPath([
        { r: 0, c: 0 },
        { r: 2, c: 2 },
      ]),
    ).toBe(false);
  });

  it('applies DL, TL, DW multipliers and length bonuses accurately', () => {
    const grid: WordCell[][] = Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 4 }, (_, c) => ({ r, c, letter: 'A', points: 1, bonus: 'none' as const })),
    );
    grid[0][0] = { r: 0, c: 0, letter: 'H', points: 2, bonus: 'DL' }; // 4
    grid[0][1] = { r: 0, c: 1, letter: 'A', points: 1, bonus: 'none' }; // 1
    grid[0][2] = { r: 0, c: 2, letter: 'U', points: 1, bonus: 'TL' }; // 3
    grid[0][3] = { r: 0, c: 3, letter: 'S', points: 1, bonus: 'DW' }; // 1 (×2 word)

    const scored4 = scoreWordPath(grid, [
      { r: 0, c: 0 },
      { r: 0, c: 1 },
      { r: 0, c: 2 },
      { r: 0, c: 3 },
    ]);
    expect(scored4.word).toBe('HAUS');
    expect(scored4.lengthBonus).toBe(0);
    expect(scored4.points).toBe((4 + 1 + 3 + 1) * 2);

    const scored5 = scoreWordPath(grid, [
      { r: 0, c: 0 },
      { r: 0, c: 1 },
      { r: 0, c: 2 },
      { r: 0, c: 3 },
      { r: 1, c: 3 },
    ]);
    expect(scored5.lengthBonus).toBe(3);
    expect(scored5.points).toBe((4 + 1 + 3 + 1 + 1) * 2 + 3);
  });

  it('validates real German words and rejects nonsense against public/dict-de.txt', () => {
    const dictPath = resolve(process.cwd(), 'public/dict-de.txt');
    const dict = parseWordList(readFileSync(dictPath, 'utf-8'));
    expect(dict.size).toBeGreaterThan(20000);

    for (const word of ['HAUS', 'BÄR', 'SONNE', 'SPIELEN', 'STRASSE', 'AM', 'ZU', 'APFEL']) {
      expect(isValidGermanWord(word, dict), `expected valid: ${word}`).toBe(true);
    }

    for (const bad of ['BAP', 'KRELF', 'TENO', 'NERT', 'BAUEK', 'XAQ', 'GMBH', 'CD', 'BZW', 'PKW']) {
      expect(isValidGermanWord(bad, dict), `expected invalid: ${bad}`).toBe(false);
    }

    // Normalizes ß -> SS
    expect(isValidGermanWord('Straße', dict)).toBe(true);
  });

  it('checks basic German plausibility helper', () => {
    expect(isPlausibleGermanWord('H')).toBe(false);
    expect(isPlausibleGermanWord('HAUS')).toBe(true);
    expect(isPlausibleGermanWord('BCD')).toBe(false);
    expect(isPlausibleGermanWord('AAAA')).toBe(false);
  });
});
