import { describe, expect, it } from 'vitest';
import {
  areAllShipsSunk,
  cellKey,
  evaluateShot,
  FLEET_SPECS,
  GRID_SIZE,
  placeFleetRandomly,
  type CellShotState,
} from './battleship';

describe('battleship engine', () => {
  it('places all 5 fleet ships inside 8x8 grid without overlap', () => {
    const fleet = placeFleetRandomly(() => 0.37);
    expect(fleet).toHaveLength(FLEET_SPECS.length);

    const seen = new Set<string>();
    for (const ship of fleet) {
      expect(ship.cells).toHaveLength(ship.length);
      for (const cell of ship.cells) {
        expect(cell.r).toBeGreaterThanOrEqual(0);
        expect(cell.r).toBeLessThan(GRID_SIZE);
        expect(cell.c).toBeGreaterThanOrEqual(0);
        expect(cell.c).toBeLessThan(GRID_SIZE);
        const k = cellKey(cell.r, cell.c);
        expect(seen.has(k)).toBe(false);
        seen.add(k);
      }
    }
  });

  it('evaluates misses, hits, sinking a ship, and winning when all ships sink', () => {
    const fleet = placeFleetRandomly(() => 0.15);
    const occupied = new Set(fleet.flatMap((s) => s.cells.map((c) => cellKey(c.r, c.c))));

    // Find an empty cell for a miss
    let missCell = { r: 0, c: 0 };
    outer: for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (!occupied.has(cellKey(r, c))) {
          missCell = { r, c };
          break outer;
        }
      }
    }

    let shots: Record<string, CellShotState> = {};
    const missRes = evaluateShot(fleet, shots, missCell.r, missCell.c);
    expect(missRes.outcome).toBe('miss');
    expect(missRes.allSunk).toBe(false);
    shots = missRes.nextShots;

    // Sink all ships one by one
    for (let sIdx = 0; sIdx < fleet.length; sIdx++) {
      const ship = fleet[sIdx];
      for (let i = 0; i < ship.cells.length; i++) {
        const cell = ship.cells[i];
        const res = evaluateShot(fleet, shots, cell.r, cell.c);
        shots = res.nextShots;
        if (i < ship.cells.length - 1) {
          expect(res.outcome).toBe('hit');
        } else {
          expect(res.outcome).toBe('sunk');
          expect(res.shipName).toBe(ship.name);
        }
      }
    }

    expect(areAllShipsSunk(fleet, shots)).toBe(true);
  });
});
