import { describe, expect, it } from 'vitest';
import {
  applyCheckersMove,
  countCheckersPieces,
  createInitialCheckersState,
  getLegalMovesForBoard,
  type CheckersPiece,
  type CheckersState,
} from './checkers';

function emptyBoard(): (CheckersPiece | null)[][] {
  return Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => null));
}

describe('checkers engine', () => {
  it('initializes with 12 red and 12 white pieces on dark squares', () => {
    const state = createInitialCheckersState();
    expect(countCheckersPieces(state.board, 'red')).toBe(12);
    expect(countCheckersPieces(state.board, 'white')).toBe(12);
    expect(state.turn).toBe('white');
    const legal = getLegalMovesForBoard(state.board, 'white');
    expect(legal.length).toBe(7);
  });

  it('enforces mandatory capture (Schlagzwang)', () => {
    const board = emptyBoard();
    board[5][2] = { color: 'white', king: false };
    board[4][3] = { color: 'red', king: false };
    board[6][5] = { color: 'white', king: false };

    const legal = getLegalMovesForBoard(board, 'white');
    expect(legal).toHaveLength(1);
    expect(legal[0]).toMatchObject({ fromR: 5, fromC: 2, toR: 3, toC: 4 });
    expect(legal[0].captured).toEqual({ r: 4, c: 3 });
  });

  it('supports multi-jump chains and ends turn once chain finishes', () => {
    const board = emptyBoard();
    board[6][1] = { color: 'white', king: false };
    board[5][2] = { color: 'red', king: false };
    board[3][4] = { color: 'red', king: false };

    const start: CheckersState = {
      board,
      turn: 'white',
      forcedPiece: null,
      winner: null,
      capturedCount: { white: 0, red: 0 },
      lastMove: null,
    };

    const after1 = applyCheckersMove(start, 6, 1, 4, 3);
    expect(after1).not.toBeNull();
    expect(after1!.turn).toBe('white');
    expect(after1!.forcedPiece).toEqual({ r: 4, c: 3 });
    expect(after1!.capturedCount.white).toBe(1);

    const after2 = applyCheckersMove(after1!, 4, 3, 2, 5);
    expect(after2).not.toBeNull();
    expect(after2!.winner).toBe('white');
    expect(after2!.capturedCount.white).toBe(2);
    expect(countCheckersPieces(after2!.board, 'red')).toBe(0);
  });

  it('promotes pieces on back row and allows flying king captures', () => {
    const board = emptyBoard();
    board[1][2] = { color: 'white', king: false };
    board[6][1] = { color: 'red', king: false };

    const s1 = applyCheckersMove(
      {
        board,
        turn: 'white',
        forcedPiece: null,
        winner: null,
        capturedCount: { white: 0, red: 0 },
        lastMove: null,
      },
      1,
      2,
      0,
      3,
    );
    expect(s1!.board[0][3]).toEqual({ color: 'white', king: true });
    expect(s1!.turn).toBe('red');

    // Now test flying king capture diagonally across multiple squares
    const kb = emptyBoard();
    kb[0][3] = { color: 'white', king: true };
    kb[3][6] = { color: 'red', king: false };
    const kMoves = getLegalMovesForBoard(kb, 'white');
    expect(kMoves).toHaveLength(1);
    expect(kMoves[0]).toMatchObject({ fromR: 0, fromC: 3, toR: 4, toC: 7, captured: { r: 3, c: 6 } });
  });
});
