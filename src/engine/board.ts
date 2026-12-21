import type { BoardLength, BoardTile, TileColor } from '../types/game';

export const COLOR_CYCLE: readonly TileColor[] = ['red', 'yellow', 'green', 'blue'];

const CYCLES_BY_LENGTH: Record<BoardLength, number> = {
  short: 3, // 12 colored footprints
  medium: 4, // 16 colored footprints
  long: 6, // 24 colored footprints
};

/**
 * Builds the linear game board: start tile (index 0), repeating colored
 * footprints, and the lake goal tile at the end.
 */
export function createBoard(length: BoardLength): BoardTile[] {
  const cycles = CYCLES_BY_LENGTH[length];
  const footprintCount = cycles * COLOR_CYCLE.length;

  const tiles: BoardTile[] = [{ index: 0, type: 'start' }];

  for (let i = 0; i < footprintCount; i++) {
    tiles.push({
      index: i + 1,
      type: 'footprint',
      color: COLOR_CYCLE[i % COLOR_CYCLE.length],
    });
  }

  tiles.push({
    index: footprintCount + 1,
    type: 'lake',
  });

  return tiles;
}

/**
 * Finds the next footprint strictly ahead of `currentPos` matching `color`.
 * If no matching footprint remains before the end, returns the lake index.
 */
export function findNextColorPosition(
  board: BoardTile[],
  currentPos: number,
  color: TileColor,
): number {
  if (board.length === 0) return 0;

  const lakeIndex = board.length - 1;
  const startIndex = Math.max(0, currentPos + 1);

  for (let i = startIndex; i < board.length; i++) {
    const tile = board[i];
    if (tile.type === 'footprint' && tile.color === color) {
      return tile.index;
    }
  }

  return lakeIndex;
}

/**
 * Advances a position by `steps`, clamped to `[0, board.length - 1]`.
 */
export function advanceBySteps(board: BoardTile[], currentPos: number, steps: number): number {
  if (board.length === 0) return 0;
  const maxIndex = board.length - 1;
  return Math.min(maxIndex, Math.max(0, currentPos + steps));
}
