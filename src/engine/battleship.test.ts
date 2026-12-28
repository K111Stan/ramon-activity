import { describe, expect, it } from 'vitest';
import {
  areAllShipsSunk,
  cellKey,
  evaluateShot,
  FLEET_SPECS,
  GRID_SIZE,
  placeFleetRandomly,
  placeOrMoveShip,
  rotateShipInPlace,
  type CellShotState,
  type PlacedShip,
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

  it('allows free placement, moving, and rotation while rejecting overlaps and out-of-bounds', () => {
    let fleet: PlacedShip[] = [];
    const carrier = FLEET_SPECS[0]; // length 4
    const cruiser = FLEET_SPECS[1]; // length 3

    // Place carrier horizontally at (0, 0)
    const afterCarrier = placeOrMoveShip(fleet, carrier, 0, 0, true);
    expect(afterCarrier).not.toBeNull();
    fleet = afterCarrier!;
    expect(fleet).toHaveLength(1);
    expect(fleet[0].cells).toEqual([
      { r: 0, c: 0 },
      { r: 0, c: 1 },
      { r: 0, c: 2 },
      { r: 0, c: 3 },
    ]);

    // Reject out-of-bounds placement for cruiser at (0, 6) horizontal (length 3 -> cols 6,7,8)
    expect(placeOrMoveShip(fleet, cruiser, 0, 6, true)).toBeNull();

    // Reject overlapping placement with carrier at (0, 2) vertical
    expect(placeOrMoveShip(fleet, cruiser, 0, 2, false)).toBeNull();

    // Place cruiser validly at (2, 1) horizontal
    const afterCruiser = placeOrMoveShip(fleet, cruiser, 2, 1, true);
    expect(afterCruiser).not.toBeNull();
    fleet = afterCruiser!;
    expect(fleet).toHaveLength(2);

    // Move carrier to (4, 4) vertical
    const movedCarrier = placeOrMoveShip(fleet, carrier, 4, 4, false);
    expect(movedCarrier).not.toBeNull();
    fleet = movedCarrier!;
    expect(fleet.find((s) => s.id === carrier.id)?.cells).toEqual([
      { r: 4, c: 4 },
      { r: 5, c: 4 },
      { r: 6, c: 4 },
      { r: 7, c: 4 },
    ]);

    // Rotate cruiser in place at (2, 1) -> becomes vertical (2,1),(3,1),(4,1)
    const rotated = rotateShipInPlace(fleet, cruiser.id);
    expect(rotated).not.toBeNull();
    expect(rotated!.find((s) => s.id === cruiser.id)?.horizontal).toBe(false);
    expect(rotated!.find((s) => s.id === cruiser.id)?.cells).toEqual([
      { r: 2, c: 1 },
      { r: 3, c: 1 },
      { r: 4, c: 1 },
    ]);
  });
});
