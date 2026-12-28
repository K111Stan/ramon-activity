export type MillColor = 'white' | 'black';
export type MillPlayerPhase = 'PLACING' | 'MOVING' | 'FLYING';

export interface MillNodeCoord {
  x: number;
  y: number;
}

export interface MillState {
  board: (MillColor | null)[];
  turn: MillColor;
  unplaced: { white: number; black: number };
  pendingRemove: boolean;
  winner: MillColor | null;
  lastAction?: string;
}

/**
 * 24 Nine Men's Morris nodes on a 0..6 grid.
 * Outer ring: 0-7, Middle ring: 8-15, Inner ring: 16-23.
 */
export const MILL_NODES: MillNodeCoord[] = [
  // Outer square (0..7)
  { x: 0, y: 0 }, // 0
  { x: 3, y: 0 }, // 1
  { x: 6, y: 0 }, // 2
  { x: 6, y: 3 }, // 3
  { x: 6, y: 6 }, // 4
  { x: 3, y: 6 }, // 5
  { x: 0, y: 6 }, // 6
  { x: 0, y: 3 }, // 7
  // Middle square (8..15)
  { x: 1, y: 1 }, // 8
  { x: 3, y: 1 }, // 9
  { x: 5, y: 1 }, // 10
  { x: 5, y: 3 }, // 11
  { x: 5, y: 5 }, // 12
  { x: 3, y: 5 }, // 13
  { x: 1, y: 5 }, // 14
  { x: 1, y: 3 }, // 15
  // Inner square (16..23)
  { x: 2, y: 2 }, // 16
  { x: 3, y: 2 }, // 17
  { x: 4, y: 2 }, // 18
  { x: 4, y: 3 }, // 19
  { x: 4, y: 4 }, // 20
  { x: 3, y: 4 }, // 21
  { x: 2, y: 4 }, // 22
  { x: 2, y: 3 }, // 23
];

export const MILL_ADJACENCY: number[][] = [
  // Outer
  [1, 7],       // 0
  [0, 2, 9],    // 1
  [1, 3],       // 2
  [2, 4, 11],   // 3
  [3, 5],       // 4
  [4, 6, 13],   // 5
  [5, 7],       // 6
  [6, 0, 15],   // 7
  // Middle
  [9, 15],      // 8
  [8, 10, 1, 17], // 9
  [9, 11],      // 10
  [10, 12, 3, 19], // 11
  [11, 13],     // 12
  [12, 14, 5, 21], // 13
  [13, 15],     // 14
  [14, 8, 7, 23], // 15
  // Inner
  [17, 23],     // 16
  [16, 18, 9],  // 17
  [17, 19],     // 18
  [18, 20, 11], // 19
  [19, 21],     // 20
  [20, 22, 13], // 21
  [21, 23],     // 22
  [22, 16, 15], // 23
];

/** All 16 mill triples (12 square edges + 4 cross spokes). */
export const MILL_LINES: Array<[number, number, number]> = [
  // Outer edges
  [0, 1, 2],
  [2, 3, 4],
  [4, 5, 6],
  [6, 7, 0],
  // Middle edges
  [8, 9, 10],
  [10, 11, 12],
  [12, 13, 14],
  [14, 15, 8],
  // Inner edges
  [16, 17, 18],
  [18, 19, 20],
  [20, 21, 22],
  [22, 23, 16],
  // Cross spokes
  [1, 9, 17],
  [3, 11, 19],
  [5, 13, 21],
  [7, 15, 23],
];

export function oppositeMillColor(color: MillColor): MillColor {
  return color === 'white' ? 'black' : 'white';
}

export function createInitialMillState(): MillState {
  return {
    board: Array<MillColor | null>(24).fill(null),
    turn: 'white',
    unplaced: { white: 9, black: 9 },
    pendingRemove: false,
    winner: null,
  };
}

export function countMillStones(board: (MillColor | null)[], color: MillColor): number {
  let count = 0;
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === color) count += 1;
  }
  return count;
}

export function getPlayerPhase(state: MillState, color: MillColor): MillPlayerPhase {
  if (state.unplaced[color] > 0) return 'PLACING';
  return countMillStones(state.board, color) === 3 ? 'FLYING' : 'MOVING';
}

export function isNodeInMill(board: (MillColor | null)[], node: number, color: MillColor): boolean {
  if (board[node] !== color) return false;
  return MILL_LINES.some(
    (line) =>
      line.includes(node) &&
      board[line[0]] === color &&
      board[line[1]] === color &&
      board[line[2]] === color,
  );
}

/**
 * Returns opponent nodes that can be removed. Stones inside a mill are protected
 * unless ALL opponent stones on the board are inside mills.
 */
export function getRemovableNodes(board: (MillColor | null)[], opponentColor: MillColor): number[] {
  const allOpp: number[] = [];
  const nonMillOpp: number[] = [];
  for (let i = 0; i < 24; i += 1) {
    if (board[i] === opponentColor) {
      allOpp.push(i);
      if (!isNodeInMill(board, i, opponentColor)) {
        nonMillOpp.push(i);
      }
    }
  }
  return nonMillOpp.length > 0 ? nonMillOpp : allOpp;
}

export function getValidDestinations(state: MillState, fromNode: number): number[] {
  if (state.winner || state.pendingRemove) return [];
  const owner = state.board[fromNode];
  if (owner !== state.turn) return [];
  const phase = getPlayerPhase(state, state.turn);
  if (phase === 'PLACING') return [];

  if (phase === 'FLYING') {
    const dests: number[] = [];
    for (let i = 0; i < 24; i += 1) {
      if (state.board[i] === null) dests.push(i);
    }
    return dests;
  }

  return MILL_ADJACENCY[fromNode].filter((n) => state.board[n] === null);
}

export function hasAnyLegalMove(state: MillState, color: MillColor): boolean {
  if (state.unplaced[color] > 0) {
    return state.board.some((cell) => cell === null);
  }
  const onBoard = countMillStones(state.board, color);
  if (onBoard < 3) return false;
  if (onBoard === 3) {
    return state.board.some((cell) => cell === null);
  }
  for (let i = 0; i < 24; i += 1) {
    if (state.board[i] === color && MILL_ADJACENCY[i].some((n) => state.board[n] === null)) {
      return true;
    }
  }
  return false;
}

function finalizeTurn(state: MillState, mover: MillColor): MillState {
  const opp = oppositeMillColor(mover);
  const oppTotal = state.unplaced[opp] + countMillStones(state.board, opp);
  if (oppTotal < 3) {
    return { ...state, turn: opp, pendingRemove: false, winner: mover };
  }
  if (!hasAnyLegalMove(state, opp)) {
    return { ...state, turn: opp, pendingRemove: false, winner: mover };
  }
  return { ...state, turn: opp, pendingRemove: false, winner: null };
}

export function placeStone(state: MillState, node: number): MillState | null {
  if (state.winner || state.pendingRemove) return null;
  if (node < 0 || node >= 24 || state.board[node] !== null) return null;
  if (state.unplaced[state.turn] <= 0) return null;

  const board = [...state.board];
  board[node] = state.turn;
  const unplaced = {
    ...state.unplaced,
    [state.turn]: state.unplaced[state.turn] - 1,
  };
  const next: MillState = { ...state, board, unplaced };

  if (isNodeInMill(board, node, state.turn)) {
    const opp = oppositeMillColor(state.turn);
    if (getRemovableNodes(board, opp).length > 0) {
      return { ...next, pendingRemove: true };
    }
  }

  return finalizeTurn(next, state.turn);
}

export function moveStone(state: MillState, fromNode: number, toNode: number): MillState | null {
  if (state.winner || state.pendingRemove) return null;
  const valid = getValidDestinations(state, fromNode);
  if (!valid.includes(toNode)) return null;

  const board = [...state.board];
  board[fromNode] = null;
  board[toNode] = state.turn;
  const next: MillState = { ...state, board };

  if (isNodeInMill(board, toNode, state.turn)) {
    const opp = oppositeMillColor(state.turn);
    if (getRemovableNodes(board, opp).length > 0) {
      return { ...next, pendingRemove: true };
    }
  }

  return finalizeTurn(next, state.turn);
}

export function removeStone(state: MillState, node: number): MillState | null {
  if (state.winner || !state.pendingRemove) return null;
  const opp = oppositeMillColor(state.turn);
  const removable = getRemovableNodes(state.board, opp);
  if (!removable.includes(node)) return null;

  const board = [...state.board];
  board[node] = null;
  const next: MillState = { ...state, board, pendingRemove: false };
  return finalizeTurn(next, state.turn);
}
