export const GRID_SIZE = 8;
export const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;

export interface ShipSpec {
  id: string;
  name: string;
  length: number;
  emoji: string;
}

export const FLEET_SPECS: ShipSpec[] = [
  { id: 'carrier', name: 'Piratenschiff', length: 4, emoji: '🏴‍☠️' },
  { id: 'cruiser', name: 'Kreuzer', length: 3, emoji: '🚢' },
  { id: 'submarine', name: 'U-Boot', length: 3, emoji: '🤿' },
  { id: 'destroyer', name: 'Schnellboot', length: 2, emoji: '🚤' },
  { id: 'boat', name: 'Ruderboot', length: 2, emoji: '🛶' },
];

export interface CellCoord {
  r: number;
  c: number;
}

export interface PlacedShip extends ShipSpec {
  cells: CellCoord[];
  horizontal: boolean;
}

export type CellShotState = 'unknown' | 'miss' | 'hit' | 'sunk';

export function cellKey(r: number, c: number): string {
  return `${r},${c}`;
}

export function formatCoord(r: number, c: number): string {
  return `${COL_LABELS[c] ?? '?'}${r + 1}`;
}

export function canPlaceShip(
  ships: PlacedShip[],
  length: number,
  r: number,
  c: number,
  horizontal: boolean,
  ignoreShipId?: string,
): boolean {
  const occupied = new Set<string>();
  for (const s of ships) {
    if (s.id === ignoreShipId) continue;
    for (const cell of s.cells) {
      occupied.add(cellKey(cell.r, cell.c));
    }
  }

  for (let i = 0; i < length; i++) {
    const nr = horizontal ? r : r + i;
    const nc = horizontal ? c + i : c;
    if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE) return false;
    if (occupied.has(cellKey(nr, nc))) return false;
  }
  return true;
}

export function buildShipCells(r: number, c: number, length: number, horizontal: boolean): CellCoord[] {
  const cells: CellCoord[] = [];
  for (let i = 0; i < length; i++) {
    cells.push({
      r: horizontal ? r : r + i,
      c: horizontal ? c + i : c,
    });
  }
  return cells;
}

export function placeOrMoveShip(
  fleet: PlacedShip[],
  spec: ShipSpec,
  r: number,
  c: number,
  horizontal: boolean,
): PlacedShip[] | null {
  if (!canPlaceShip(fleet, spec.length, r, c, horizontal, spec.id)) {
    return null;
  }
  const placedShip: PlacedShip = {
    ...spec,
    horizontal,
    cells: buildShipCells(r, c, spec.length, horizontal),
  };
  const idx = fleet.findIndex((s) => s.id === spec.id);
  if (idx === -1) {
    return [...fleet, placedShip];
  }
  return fleet.map((s) => (s.id === spec.id ? placedShip : s));
}

export function rotateShipInPlace(fleet: PlacedShip[], shipId: string): PlacedShip[] | null {
  const ship = fleet.find((s) => s.id === shipId);
  if (!ship || ship.cells.length === 0) return null;
  const anchor = ship.cells[0];
  const nextHorizontal = !ship.horizontal;
  return placeOrMoveShip(fleet, ship, anchor.r, anchor.c, nextHorizontal);
}

export function placeFleetRandomly(rng: () => number = Math.random): PlacedShip[] {
  const placed: PlacedShip[] = [];
  for (const spec of FLEET_SPECS) {
    let done = false;
    for (let attempt = 0; attempt < 200; attempt++) {
      const horizontal = rng() >= 0.5;
      const r = Math.floor(rng() * GRID_SIZE);
      const c = Math.floor(rng() * GRID_SIZE);
      if (canPlaceShip(placed, spec.length, r, c, horizontal)) {
        placed.push({
          ...spec,
          horizontal,
          cells: buildShipCells(r, c, spec.length, horizontal),
        });
        done = true;
        break;
      }
    }
    if (!done) {
      // Deterministic fallback scan
      outer: for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          for (const horizontal of [true, false]) {
            if (canPlaceShip(placed, spec.length, r, c, horizontal)) {
              placed.push({
                ...spec,
                horizontal,
                cells: buildShipCells(r, c, spec.length, horizontal),
              });
              break outer;
            }
          }
        }
      }
    }
  }
  return placed;
}

export interface ShotOutcome {
  outcome: 'miss' | 'hit' | 'sunk' | 'already';
  shipName?: string;
  sunkCells?: CellCoord[];
  allSunk: boolean;
  nextShots: Record<string, CellShotState>;
}

export function evaluateShot(
  fleet: PlacedShip[],
  shotsReceived: Record<string, CellShotState>,
  r: number,
  c: number,
): ShotOutcome {
  const key = cellKey(r, c);
  if (shotsReceived[key] && shotsReceived[key] !== 'unknown') {
    return {
      outcome: 'already',
      allSunk: areAllShipsSunk(fleet, shotsReceived),
      nextShots: shotsReceived,
    };
  }

  const nextShots: Record<string, CellShotState> = { ...shotsReceived };
  const hitShip = fleet.find((s) => s.cells.some((cell) => cell.r === r && cell.c === c));

  if (!hitShip) {
    nextShots[key] = 'miss';
    return {
      outcome: 'miss',
      allSunk: false,
      nextShots,
    };
  }

  nextShots[key] = 'hit';
  const shipSunk = hitShip.cells.every((cell) => {
    const st = nextShots[cellKey(cell.r, cell.c)];
    return st === 'hit' || st === 'sunk';
  });

  if (shipSunk) {
    for (const cell of hitShip.cells) {
      nextShots[cellKey(cell.r, cell.c)] = 'sunk';
    }
    return {
      outcome: 'sunk',
      shipName: hitShip.name,
      sunkCells: hitShip.cells,
      allSunk: areAllShipsSunk(fleet, nextShots),
      nextShots,
    };
  }

  return {
    outcome: 'hit',
    shipName: hitShip.name,
    allSunk: false,
    nextShots,
  };
}

export function areAllShipsSunk(
  fleet: PlacedShip[],
  shotsReceived: Record<string, CellShotState>,
): boolean {
  return fleet.every((ship) =>
    ship.cells.every((cell) => {
      const st = shotsReceived[cellKey(cell.r, cell.c)];
      return st === 'hit' || st === 'sunk';
    }),
  );
}
