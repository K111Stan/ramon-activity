import { describe, expect, it } from 'vitest';
import {
  createInitialMillState,
  getPlayerPhase,
  getRemovableNodes,
  getValidDestinations,
  isNodeInMill,
  MILL_ADJACENCY,
  MILL_LINES,
  moveStone,
  placeStone,
  removeStone,
} from './mill';

describe('mill engine', () => {
  it('has 16 valid mill lines and symmetric adjacency', () => {
    expect(MILL_LINES).toHaveLength(16);
    expect(MILL_ADJACENCY).toHaveLength(24);
    for (let u = 0; u < 24; u += 1) {
      for (const v of MILL_ADJACENCY[u]) {
        expect(MILL_ADJACENCY[v]).toContain(u);
      }
    }
  });

  it('detects mill formation during placing and protects opponent mill stones', () => {
    let state = createInitialMillState();
    // White places 0, Black places 8
    state = placeStone(state, 0)!;
    state = placeStone(state, 8)!;
    // White places 1, Black places 9
    state = placeStone(state, 1)!;
    state = placeStone(state, 9)!;
    // White places 2 -> closes mill [0,1,2]
    state = placeStone(state, 2)!;
    expect(state.pendingRemove).toBe(true);
    expect(state.turn).toBe('white');
    expect(isNodeInMill(state.board, 0, 'white')).toBe(true);

    // Removing non-mill stone works
    const afterRemove = removeStone(state, 8)!;
    expect(afterRemove.pendingRemove).toBe(false);
    expect(afterRemove.board[8]).toBeNull();
    expect(afterRemove.turn).toBe('black');

    // Protected mill rule: black has mill [8,9,10] + free stone 11
    const board = Array<'white' | 'black' | null>(24).fill(null);
    board[8] = 'black';
    board[9] = 'black';
    board[10] = 'black';
    board[11] = 'black';
    expect(getRemovableNodes(board, 'black')).toEqual([11]);

    // Exception: all opponent stones are inside a mill
    board[11] = null;
    expect(getRemovableNodes(board, 'black')).toEqual([8, 9, 10]);
  });

  it('supports moving and flying phases and detects win when opponent drops below 3 stones', () => {
    const board = Array<'white' | 'black' | null>(24).fill(null);
    board[0] = 'white';
    board[1] = 'white';
    board[7] = 'white'; // 3 white stones -> flying!
    board[8] = 'black';
    board[9] = 'black';
    board[15] = 'black';

    const state = {
      board,
      turn: 'white' as const,
      unplaced: { white: 0, black: 0 },
      pendingRemove: false,
      winner: null,
    };

    expect(getPlayerPhase(state, 'white')).toBe('FLYING');
    const dests = getValidDestinations(state, 7);
    expect(dests).toContain(2); // can fly anywhere empty

    const moved = moveStone(state, 7, 2)!;
    expect(moved.pendingRemove).toBe(true); // mill [0,1,2] formed!
    const finalState = removeStone(moved, 15)!;
    expect(finalState.winner).toBe('white');
  });
});
