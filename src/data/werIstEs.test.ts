import { describe, expect, it } from 'vitest';
import { FIGURES } from './figures';
import {
  buildBoardFromRoomCode,
  doesFigureHaveTrait,
  FIGURE_TRAITS,
  generateRoomCode,
  normalizeRoomCode,
  validateRoomCode,
} from './werIstEs';

function boardContainsNoRacers() {
  return ['BAER42', 'DINO99', 'ELSA11'].every((c) =>
    buildBoardFromRoomCode(c).every((f) => f.category !== 'racers'),
  );
}

describe('werIstEs data & deterministic room boards', () => {
  it('builds identical 24-figure boards for the same room code across devices', () => {
    const boardA = buildBoardFromRoomCode('baer42');
    const boardB = buildBoardFromRoomCode('BAER-42');

    expect(boardA).toHaveLength(24);
    expect(boardB).toHaveLength(24);
    expect(boardA.map((f) => f.id)).toEqual(boardB.map((f) => f.id));
    expect(new Set(boardA.map((f) => f.id)).size).toBe(24);

    const otherBoard = buildBoardFromRoomCode('DINO99');
    expect(otherBoard.map((f) => f.id)).not.toEqual(boardA.map((f) => f.id));
  });

  it('defines traits for every one of the 48 figures', () => {
    for (const fig of FIGURES) {
      expect(FIGURE_TRAITS[fig.id]).toBeDefined();
      expect(FIGURE_TRAITS[fig.id].length).toBeGreaterThan(0);
    }

    expect(doesFigureHaveTrait('pikachu', 'pokemon')).toBe(true);
    expect(boardContainsNoRacers()).toBe(true);
    expect(doesFigureHaveTrait('racer-flame', 'animal')).toBe(false);
    expect(doesFigureHaveTrait('dino-trex', 'dino')).toBe(true);
  });

  it('normalizes and generates valid room codes', () => {
    expect(normalizeRoomCode(' baer-42! ')).toBe('BAER42');
    const code = generateRoomCode(() => 0.25);
    expect(code).toMatch(/^[A-Z0-9]{4,8}$/);
    expect(validateRoomCode('baer42').valid).toBe(true);
    expect(validateRoomCode('baer42').checkIcons).toBe(validateRoomCode('BAER42').checkIcons);
    expect(validateRoomCode('ab').valid).toBe(false);
    expect(validateRoomCode('BAER!').valid).toBe(false);
  });
});
