export type CheckersColor = 'white' | 'red';

export interface CheckersPiece {
  color: CheckersColor;
  king: boolean;
}

export interface BoardCoord {
  r: number;
  c: number;
}

export interface CheckersMove {
  fromR: number;
  fromC: number;
  toR: number;
  toC: number;
  captured?: BoardCoord;
}

export interface CheckersState {
  board: (CheckersPiece | null)[][];
  turn: CheckersColor;
  forcedPiece: BoardCoord | null;
  winner: CheckersColor | null;
  capturedCount: { white: number; red: number };
  lastMove: CheckersMove | null;
}

export const CHECKERS_SIZE = 8;

const ALL_DIRS: Array<[number, number]> = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

export function oppositeCheckersColor(color: CheckersColor): CheckersColor {
  return color === 'white' ? 'red' : 'white';
}

export function isDarkSquare(r: number, c: number): boolean {
  return (r + c) % 2 === 1;
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < CHECKERS_SIZE && c >= 0 && c < CHECKERS_SIZE;
}

export function createInitialCheckersBoard(): (CheckersPiece | null)[][] {
  const board: (CheckersPiece | null)[][] = Array.from({ length: CHECKERS_SIZE }, () =>
    Array.from({ length: CHECKERS_SIZE }, () => null),
  );

  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < CHECKERS_SIZE; c += 1) {
      if (isDarkSquare(r, c)) {
        board[r][c] = { color: 'red', king: false };
      }
    }
  }
  for (let r = 5; r < CHECKERS_SIZE; r += 1) {
    for (let c = 0; c < CHECKERS_SIZE; c += 1) {
      if (isDarkSquare(r, c)) {
        board[r][c] = { color: 'white', king: false };
      }
    }
  }
  return board;
}

export function createInitialCheckersState(): CheckersState {
  return {
    board: createInitialCheckersBoard(),
    turn: 'white',
    forcedPiece: null,
    winner: null,
    capturedCount: { white: 0, red: 0 },
    lastMove: null,
  };
}

function cloneBoard(board: (CheckersPiece | null)[][]): (CheckersPiece | null)[][] {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function getPieceCaptures(
  board: (CheckersPiece | null)[][],
  r: number,
  c: number,
  piece: CheckersPiece,
): CheckersMove[] {
  const moves: CheckersMove[] = [];
  const opp = oppositeCheckersColor(piece.color);

  if (piece.king) {
    // Flying king: capture any single opponent piece on a diagonal and land on any empty square beyond it
    for (const [dr, dc] of ALL_DIRS) {
      let nr = r + dr;
      let nc = c + dc;
      let enemyCoord: BoardCoord | null = null;
      while (inBounds(nr, nc)) {
        const cell = board[nr][nc];
        if (!enemyCoord) {
          if (!cell) {
            nr += dr;
            nc += dc;
            continue;
          }
          if (cell.color === opp) {
            enemyCoord = { r: nr, c: nc };
            nr += dr;
            nc += dc;
            continue;
          }
          break; // Own piece blocks
        } else {
          if (!cell) {
            moves.push({
              fromR: r,
              fromC: c,
              toR: nr,
              toC: nc,
              captured: enemyCoord,
            });
            nr += dr;
            nc += dc;
            continue;
          }
          break; // Second piece stops slide
        }
      }
    }
  } else {
    const forwardDr = piece.color === 'white' ? -1 : 1;
    for (const dc of [-1, 1]) {
      const mr = r + forwardDr;
      const mc = c + dc;
      const lr = r + forwardDr * 2;
      const lc = c + dc * 2;
      if (!inBounds(lr, lc)) continue;
      const mid = board[mr][mc];
      if (mid && mid.color === opp && !board[lr][lc]) {
        moves.push({
          fromR: r,
          fromC: c,
          toR: lr,
          toC: lc,
          captured: { r: mr, c: mc },
        });
      }
    }
  }

  return moves;
}

function getPieceSteps(
  board: (CheckersPiece | null)[][],
  r: number,
  c: number,
  piece: CheckersPiece,
): CheckersMove[] {
  const moves: CheckersMove[] = [];

  if (piece.king) {
    for (const [dr, dc] of ALL_DIRS) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc) && !board[nr][nc]) {
        moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
        nr += dr;
        nc += dc;
      }
    }
  } else {
    const forwardDr = piece.color === 'white' ? -1 : 1;
    for (const dc of [-1, 1]) {
      const nr = r + forwardDr;
      const nc = c + dc;
      if (inBounds(nr, nc) && !board[nr][nc]) {
        moves.push({ fromR: r, fromC: c, toR: nr, toC: nc });
      }
    }
  }

  return moves;
}

/**
 * Returns all legal moves for `turn`. Enforces mandatory capture (Schlagzwang)
 * and restricts to `forcedPiece` during a multi-jump chain.
 */
export function getLegalMovesForBoard(
  board: (CheckersPiece | null)[][],
  turn: CheckersColor,
  forcedPiece: BoardCoord | null = null,
): CheckersMove[] {
  if (forcedPiece) {
    const p = board[forcedPiece.r]?.[forcedPiece.c];
    if (!p || p.color !== turn) return [];
    return getPieceCaptures(board, forcedPiece.r, forcedPiece.c, p);
  }

  const captures: CheckersMove[] = [];
  const steps: CheckersMove[] = [];

  for (let r = 0; r < CHECKERS_SIZE; r += 1) {
    for (let c = 0; c < CHECKERS_SIZE; c += 1) {
      const piece = board[r][c];
      if (!piece || piece.color !== turn) continue;
      captures.push(...getPieceCaptures(board, r, c, piece));
      steps.push(...getPieceSteps(board, r, c, piece));
    }
  }

  return captures.length > 0 ? captures : steps;
}

export function countCheckersPieces(
  board: (CheckersPiece | null)[][],
  color: CheckersColor,
): number {
  let count = 0;
  for (let r = 0; r < CHECKERS_SIZE; r += 1) {
    for (let c = 0; c < CHECKERS_SIZE; c += 1) {
      if (board[r][c]?.color === color) count += 1;
    }
  }
  return count;
}

export function applyCheckersMove(
  state: CheckersState,
  fromR: number,
  fromC: number,
  toR: number,
  toC: number,
): CheckersState | null {
  if (state.winner) return null;

  const legal = getLegalMovesForBoard(state.board, state.turn, state.forcedPiece);
  const move = legal.find(
    (m) => m.fromR === fromR && m.fromC === fromC && m.toR === toR && m.toC === toC,
  );
  if (!move) return null;

  const board = cloneBoard(state.board);
  const piece = board[move.fromR][move.fromC];
  if (!piece) return null;

  board[move.fromR][move.fromC] = null;
  const capturedCount = { ...state.capturedCount };

  if (move.captured) {
    board[move.captured.r][move.captured.c] = null;
    capturedCount[state.turn] += 1;
  }

  const promotionRow = state.turn === 'white' ? 0 : CHECKERS_SIZE - 1;
  const justPromoted = !piece.king && move.toR === promotionRow;
  const placed: CheckersPiece = {
    color: piece.color,
    king: piece.king || justPromoted,
  };
  board[move.toR][move.toC] = placed;

  // Check multi-jump continuation (ends if just promoted)
  if (move.captured && !justPromoted) {
    const furtherCaptures = getPieceCaptures(board, move.toR, move.toC, placed);
    if (furtherCaptures.length > 0) {
      return {
        board,
        turn: state.turn,
        forcedPiece: { r: move.toR, c: move.toC },
        winner: null,
        capturedCount,
        lastMove: move,
      };
    }
  }

  const nextTurn = oppositeCheckersColor(state.turn);
  const oppCount = countCheckersPieces(board, nextTurn);
  const oppMoves = getLegalMovesForBoard(board, nextTurn, null);
  const winner = oppCount === 0 || oppMoves.length === 0 ? state.turn : null;

  return {
    board,
    turn: nextTurn,
    forcedPiece: null,
    winner,
    capturedCount,
    lastMove: move,
  };
}
