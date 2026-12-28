import { describe, expect, it } from 'vitest';
import { BOARD_THEMES, BOARD_THEME_MAP } from '../data/boards';
import { CARDS } from '../data/cards';
import { FIGURES, FIGURE_META_MAP } from '../data/figures';
import type { BoardTheme, FigureType, GameCard, GameSettings, GameState, Player } from '../types/game';
import { advanceBySteps, createBoard, findNextColorPosition } from './board';
import { drawNextCard, shuffleCards } from './deck';
import {
  DEFAULT_PLAYERS,
  DEFAULT_SETTINGS,
  createGameReducer,
  createInitialState,
  gameReducer,
  getActivePlayer,
  getEffectiveTimerSeconds,
  getOtherPlayers,
  isAdultPlayer,
} from './gameReducer';

function makeSeededRng(seed = 42): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function makePlayers(configs: Array<Partial<Player> & { id: string; name: string }>): Player[] {
  const colors: Player['elephantColor'][] = ['blue', 'coral', 'sun', 'mint'];
  return configs.map((cfg, idx) => ({
    id: cfg.id,
    name: cfg.name,
    teamId: cfg.teamId ?? (idx % 2 === 0 ? 'team-1' : 'team-2'),
    elephantColor: cfg.elephantColor ?? colors[idx % colors.length],
    ...(cfg.figure !== undefined ? { figure: cfg.figure } : {}),
  }));
}

function runToRoundResult(
  reducer: typeof gameReducer,
  initial: GameState,
  guessed: boolean,
  activity: 'mime' | 'explain' | 'draw' = 'mime',
): GameState {
  let s = reducer(initial, { type: 'DRAW_CARD' });
  s = reducer(s, { type: 'CONFIRM_EYES_CLOSED' });
  s = reducer(s, { type: 'SELECT_ACTIVITY', activity });
  s = reducer(s, { type: 'RESOLVE_ROUND', guessed });
  return s;
}

describe('board engine', () => {
  it('creates boards with exact lengths, start tile, lake tile, and color cycles', () => {
    const shortBoard = createBoard('short');
    expect(shortBoard).toHaveLength(14); // 1 start + 12 footprints + 1 lake
    expect(shortBoard[0]).toEqual({ index: 0, type: 'start' });
    expect(shortBoard[13]).toEqual({ index: 13, type: 'lake' });
    expect(shortBoard.slice(1, 5).map((t) => t.color)).toEqual(['red', 'yellow', 'green', 'blue']);
    expect(shortBoard.slice(9, 13).map((t) => t.color)).toEqual(['red', 'yellow', 'green', 'blue']);

    const mediumBoard = createBoard('medium');
    expect(mediumBoard).toHaveLength(18); // 1 + 16 + 1
    expect(mediumBoard[0]).toEqual({ index: 0, type: 'start' });
    expect(mediumBoard[17]).toEqual({ index: 17, type: 'lake' });

    const longBoard = createBoard('long');
    expect(longBoard).toHaveLength(26); // 1 + 24 + 1
    expect(longBoard[0]).toEqual({ index: 0, type: 'start' });
    expect(longBoard[25]).toEqual({ index: 25, type: 'lake' });
    expect(longBoard.filter((t) => t.type === 'footprint')).toHaveLength(24);
  });

  it('finds next matching color strictly ahead and falls back to lake', () => {
    const board = createBoard('short'); // footprints 1..12, lake 13

    // From start (0)
    expect(findNextColorPosition(board, 0, 'red')).toBe(1);
    expect(findNextColorPosition(board, 0, 'yellow')).toBe(2);
    expect(findNextColorPosition(board, 0, 'green')).toBe(3);
    expect(findNextColorPosition(board, 0, 'blue')).toBe(4);

    // Strictly ahead: standing on red (1) jumps to next red (5), not 1
    expect(findNextColorPosition(board, 1, 'red')).toBe(5);
    expect(findNextColorPosition(board, 5, 'red')).toBe(9);

    // Past the last matching color -> jumps to lake (13)
    expect(findNextColorPosition(board, 9, 'red')).toBe(13);
    expect(findNextColorPosition(board, 10, 'yellow')).toBe(13);
    expect(findNextColorPosition(board, 11, 'green')).toBe(13);
    expect(findNextColorPosition(board, 12, 'blue')).toBe(13);
    expect(findNextColorPosition(board, 13, 'red')).toBe(13);
  });

  it('advances by steps and clamps to [0, lake]', () => {
    const board = createBoard('short'); // max index 13
    expect(advanceBySteps(board, 0, 1)).toBe(1);
    expect(advanceBySteps(board, 5, 3)).toBe(8);
    expect(advanceBySteps(board, 12, 5)).toBe(13);
    expect(advanceBySteps(board, 2, -5)).toBe(0);
    expect(advanceBySteps(board, 13, 1)).toBe(13);
  });
});

describe('deck engine', () => {
  it('shuffles without mutating original array and preserves all cards', () => {
    const original = [...CARDS.slice(0, 8)];
    const snapshot = original.map((c) => c.id);
    const shuffled = shuffleCards(original, makeSeededRng(123));

    expect(original.map((c) => c.id)).toEqual(snapshot);
    expect(shuffled).toHaveLength(original.length);
    expect(shuffled.map((c) => c.id).sort()).toEqual([...snapshot].sort());
    expect(shuffled.map((c) => c.id)).not.toEqual(snapshot);
  });

  it('draws from drawPile normally without mutating piles', () => {
    const c1 = CARDS[0];
    const c2 = CARDS[1];
    const drawPile = [c1, c2];
    const discardPile = [CARDS[2]];

    const result = drawNextCard(drawPile, discardPile, CARDS, makeSeededRng(1));
    expect(result.card).toBe(c1);
    expect(result.drawPile).toEqual([c2]);
    expect(result.discardPile).toEqual([CARDS[2]]);
    expect(drawPile).toHaveLength(2);
  });

  it('reshuffles discardPile when drawPile is empty', () => {
    const discardPile: GameCard[] = CARDS.slice(0, 5);
    const result = drawNextCard([], discardPile, CARDS, makeSeededRng(7));

    expect(discardPile.some((c) => c.id === result.card.id)).toBe(true);
    expect(result.drawPile).toHaveLength(4);
    expect(result.discardPile).toEqual([]);
    const drawnIds = [result.card.id, ...result.drawPile.map((c) => c.id)].sort();
    expect(drawnIds).toEqual(discardPile.map((c) => c.id).sort());
  });

  it('reshuffles allCards when both drawPile and discardPile are empty', () => {
    const subset = CARDS.slice(0, 6);
    const result = drawNextCard([], [], subset, makeSeededRng(99));

    expect(subset.some((c) => c.id === result.card.id)).toBe(true);
    expect(result.drawPile).toHaveLength(5);
    expect(result.discardPile).toEqual([]);
  });

  it('never crashes even when drawPile, discardPile, and allCards are all empty', () => {
    const result = drawNextCard([], [], [], makeSeededRng(5));
    expect(result.card).toBeDefined();
    expect(result.drawPile.length).toBe(CARDS.length - 1);
    expect(result.discardPile).toEqual([]);
  });
});

describe('gameReducer', () => {
  it('creates initial state with sensible defaults', () => {
    const state = createInitialState();
    expect(state.phase).toBe('SETUP');
    expect(state.settings).toEqual(DEFAULT_SETTINGS);
    expect(state.players).toEqual(DEFAULT_PLAYERS);
    expect(state.board).toHaveLength(18); // medium default
    expect(getActivePlayer(state).id).toBe(DEFAULT_PLAYERS[0].id);
    expect(getOtherPlayers(state)).toHaveLength(DEFAULT_PLAYERS.length - 1);
  });

  it('rotates teams and members fairly with 4 players (2 per team)', () => {
    const reducer = createGameReducer(makeSeededRng(10));
    const players = makePlayers([
      { id: 'p1', name: 'Lina', teamId: 'team-1' },
      { id: 'p2', name: 'Ramon', teamId: 'team-2' },
      { id: 'p3', name: 'Mia', teamId: 'team-1' },
      { id: 'p4', name: 'Ben', teamId: 'team-2' },
    ]);
    const settings: GameSettings = { ...DEFAULT_SETTINGS, mode: 'teams', boardLength: 'medium' };

    let state = reducer(createInitialState(), { type: 'START_GAME', settings, players });
    expect(state.phase).toBe('BOARD');
    expect(state.tokens.map((t) => ({ id: t.id, label: t.label, color: t.color }))).toEqual([
      { id: 'team-1', label: 'Team 1', color: 'blue' },
      { id: 'team-2', label: 'Team 2', color: 'coral' },
    ]);

    const seenTurns: Array<{ teamIndex: number; playerId: string }> = [];
    for (let i = 0; i < 5; i++) {
      seenTurns.push({
        teamIndex: state.activeTeamIndex,
        playerId: getActivePlayer(state).id,
      });
      state = runToRoundResult(reducer, state, false);
      state = reducer(state, { type: 'CONTINUE_AFTER_RESULT' });
    }

    expect(seenTurns).toEqual([
      { teamIndex: 0, playerId: 'p1' },
      { teamIndex: 1, playerId: 'p2' },
      { teamIndex: 0, playerId: 'p3' },
      { teamIndex: 1, playerId: 'p4' },
      { teamIndex: 0, playerId: 'p1' },
    ]);
  });

  it('rotates teams and members fairly with 3 players (2 vs 1)', () => {
    const reducer = createGameReducer(makeSeededRng(20));
    const players = makePlayers([
      { id: 'p1', name: 'Lina', teamId: 'team-1' },
      { id: 'p2', name: 'Mia', teamId: 'team-1' },
      { id: 'p3', name: 'Ramon', teamId: 'team-2' },
    ]);
    const settings: GameSettings = { ...DEFAULT_SETTINGS, mode: 'teams', boardLength: 'medium' };

    let state = reducer(createInitialState(), { type: 'START_GAME', settings, players });
    const seenTurns: Array<{ teamIndex: number; playerId: string }> = [];

    for (let i = 0; i < 5; i++) {
      seenTurns.push({
        teamIndex: state.activeTeamIndex,
        playerId: getActivePlayer(state).id,
      });
      state = runToRoundResult(reducer, state, false);
      state = reducer(state, { type: 'CONTINUE_AFTER_RESULT' });
    }

    expect(seenTurns).toEqual([
      { teamIndex: 0, playerId: 'p1' },
      { teamIndex: 1, playerId: 'p3' },
      { teamIndex: 0, playerId: 'p2' },
      { teamIndex: 1, playerId: 'p3' },
      { teamIndex: 0, playerId: 'p1' },
    ]);
  });

  it('falls back to alternating team assignment when all players share one teamId', () => {
    const reducer = createGameReducer(makeSeededRng(30));
    const players = makePlayers([
      { id: 'p1', name: 'A', teamId: 'same' },
      { id: 'p2', name: 'B', teamId: 'same' },
      { id: 'p3', name: 'C', teamId: 'same' },
      { id: 'p4', name: 'D', teamId: 'same' },
    ]);
    const settings: GameSettings = { ...DEFAULT_SETTINGS, mode: 'teams', boardLength: 'short' };

    const state = reducer(createInitialState(), { type: 'START_GAME', settings, players });
    expect(state.tokens[0].memberIds).toEqual(['p1', 'p3']);
    expect(state.tokens[1].memberIds).toEqual(['p2', 'p4']);
    expect(getActivePlayer(state).id).toBe('p1');
  });

  it('advances explainer token immediately in teams mode on guessed round', () => {
    const reducer = createGameReducer(makeSeededRng(40));
    const state0 = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, mode: 'teams', boardLength: 'short' },
      players: DEFAULT_PLAYERS,
    });

    const drawn = reducer(state0, { type: 'DRAW_CARD' });
    const cardColor = drawn.currentCard!.color;
    const expectedPos = findNextColorPosition(drawn.board, 0, cardColor);

    let state = reducer(drawn, { type: 'CONFIRM_EYES_CLOSED' });
    state = reducer(state, { type: 'SELECT_ACTIVITY', activity: 'explain' });
    state = reducer(state, { type: 'RESOLVE_ROUND', guessed: true });

    expect(state.phase).toBe('ROUND_RESULT');
    expect(state.pendingGuesserSelection).toBe(false);
    expect(state.tokens[0].position).toBe(expectedPos);
    expect(state.tokens[1].position).toBe(0);
    expect(state.roundsPlayed).toBe(1);
    expect(state.cardsGuessed).toBe(1);
    expect(state.roundResult?.movedTokenIds).toEqual(['team-1']);
    expect(state.discardPile).toHaveLength(1);
  });

  it('handles individual mode with 3+ players: waits for guesser and gives +1 bonus step', () => {
    const reducer = createGameReducer(makeSeededRng(50));
    const players = makePlayers([
      { id: 'p1', name: 'Lina' },
      { id: 'p2', name: 'Ramon' },
      { id: 'p3', name: 'Mia' },
    ]);
    let state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, mode: 'individual', boardLength: 'medium' },
      players,
    });

    expect(state.tokens).toHaveLength(3);
    state = reducer(state, { type: 'DRAW_CARD' });
    const cardColor = state.currentCard!.color;
    const expectedExplainerPos = findNextColorPosition(state.board, 0, cardColor);

    state = reducer(state, { type: 'CONFIRM_EYES_CLOSED' });
    state = reducer(state, { type: 'SELECT_ACTIVITY', activity: 'draw' });
    state = reducer(state, { type: 'RESOLVE_ROUND', guessed: true });

    // Must pause for guesser selection without moving tokens yet
    expect(state.phase).toBe('ROUND_RESULT');
    expect(state.pendingGuesserSelection).toBe(true);
    expect(state.tokens.map((t) => t.position)).toEqual([0, 0, 0]);

    // CONTINUE_AFTER_RESULT is blocked until guesser is confirmed
    const blocked = reducer(state, { type: 'CONTINUE_AFTER_RESULT' });
    expect(blocked.phase).toBe('ROUND_RESULT');
    expect(blocked.pendingGuesserSelection).toBe(true);

    // Confirm p3 as guesser -> p1 jumps to card color, p3 gets +1 step
    state = reducer(state, { type: 'CONFIRM_GUESSER', guesserPlayerId: 'p3' });
    expect(state.pendingGuesserSelection).toBe(false);
    expect(state.phase).toBe('ROUND_RESULT');
    expect(state.tokens.find((t) => t.id === 'p1')?.position).toBe(expectedExplainerPos);
    expect(state.tokens.find((t) => t.id === 'p2')?.position).toBe(0);
    expect(state.tokens.find((t) => t.id === 'p3')?.position).toBe(1);
    expect(state.roundResult?.guesserPlayerId).toBe('p3');
    expect(state.roundResult?.movedTokenIds.sort()).toEqual(['p1', 'p3']);

    // Continue moves turn to p2
    state = reducer(state, { type: 'CONTINUE_AFTER_RESULT' });
    expect(state.phase).toBe('BOARD');
    expect(getActivePlayer(state).id).toBe('p2');
  });

  it('handles CONFIRM_GUESSER with no guesser or self-id by moving only explainer', () => {
    const reducer = createGameReducer(makeSeededRng(55));
    const players = makePlayers([
      { id: 'p1', name: 'Lina' },
      { id: 'p2', name: 'Ramon' },
      { id: 'p3', name: 'Mia' },
    ]);
    let state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, mode: 'individual', boardLength: 'medium' },
      players,
    });
    state = runToRoundResult(reducer, state, true);
    const cardColor = state.currentCard!.color;
    const expectedPos = findNextColorPosition(state.board, 0, cardColor);

    state = reducer(state, { type: 'CONFIRM_GUESSER', guesserPlayerId: 'p1' });
    expect(state.pendingGuesserSelection).toBe(false);
    expect(state.tokens.find((t) => t.id === 'p1')?.position).toBe(expectedPos);
    expect(state.tokens.find((t) => t.id === 'p2')?.position).toBe(0);
    expect(state.tokens.find((t) => t.id === 'p3')?.position).toBe(0);
    expect(state.roundResult?.guesserPlayerId).toBeUndefined();
    expect(state.roundResult?.movedTokenIds).toEqual(['p1']);
  });

  it('uses 2-player shortcut in individual mode (no guesser selection prompt)', () => {
    const reducer = createGameReducer(makeSeededRng(60));
    const players = makePlayers([
      { id: 'p1', name: 'Lina' },
      { id: 'p2', name: 'Ramon' },
    ]);
    let state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, mode: 'individual', boardLength: 'short' },
      players,
    });
    state = reducer(state, { type: 'DRAW_CARD' });
    const expectedPos = findNextColorPosition(state.board, 0, state.currentCard!.color);

    state = reducer(state, { type: 'CONFIRM_EYES_CLOSED' });
    state = reducer(state, { type: 'SELECT_ACTIVITY', activity: 'mime' });
    state = reducer(state, { type: 'RESOLVE_ROUND', guessed: true });

    expect(state.phase).toBe('ROUND_RESULT');
    expect(state.pendingGuesserSelection).toBe(false);
    expect(state.tokens.find((t) => t.id === 'p1')?.position).toBe(expectedPos);
    expect(state.tokens.find((t) => t.id === 'p2')?.position).toBe(0);
  });

  it('runs one-vs-all mode: fixed presenter, presenter + guesser advance on guess, nobody on miss', () => {
    const reducer = createGameReducer(makeSeededRng(17));
    const players = makePlayers([
      { id: 'p1', name: 'Lina', figure: 'elephant' },
      { id: 'p2', name: 'Ramon', figure: 'pikachu' },
      { id: 'p3', name: 'Mia', figure: 'elsa' },
    ]);

    let state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: {
        ...DEFAULT_SETTINGS,
        mode: 'one-vs-all',
        boardLength: 'short',
        presenterPlayerId: 'p2',
      },
      players,
    });

    // Presenter p2 starts and owns their own token alongside everyone else
    expect(state.tokens).toHaveLength(3);
    expect(state.players[state.activePlayerIndex].id).toBe('p2');

    // Round 1: Guessed -> asks who guessed (3+ players), then moves presenter (p2) + guesser (p3)
    state = reducer(state, { type: 'DRAW_CARD' });
    state = reducer(state, { type: 'CONFIRM_EYES_CLOSED' });
    state = reducer(state, { type: 'SELECT_ACTIVITY', activity: 'mime' });
    state = reducer(state, { type: 'RESOLVE_ROUND', guessed: true });
    expect(state.phase).toBe('ROUND_RESULT');
    expect(state.pendingGuesserSelection).toBe(true);

    state = reducer(state, { type: 'CONFIRM_GUESSER', guesserPlayerId: 'p3' });
    expect(state.pendingGuesserSelection).toBe(false);
    const p1Token = state.tokens.find((t) => t.id === 'p1')!;
    const p2Token = state.tokens.find((t) => t.id === 'p2')!;
    const p3Token = state.tokens.find((t) => t.id === 'p3')!;
    expect(p1Token.position).toBe(0); // did not guess
    expect(p2Token.position).toBeGreaterThan(0); // presenter moved
    expect(p3Token.position).toBe(1); // guesser moved +1

    // Continue -> activePlayer stays p2 (presenter does all activities in sequence)
    state = reducer(state, { type: 'CONTINUE_AFTER_RESULT' });
    expect(state.phase).toBe('BOARD');
    expect(state.players[state.activePlayerIndex].id).toBe('p2');

    // Round 2: Not guessed -> nobody moves, activePlayer still stays p2
    const prevPos = p2Token.position;
    state = runToRoundResult(reducer, state, false);
    expect(state.pendingGuesserSelection).toBe(false);
    expect(state.tokens.find((t) => t.id === 'p2')!.position).toBe(prevPos);
    expect(state.tokens.find((t) => t.id === 'p3')!.position).toBe(1);
    state = reducer(state, { type: 'CONTINUE_AFTER_RESULT' });
    expect(state.players[state.activePlayerIndex].id).toBe('p2');
  });

  it('runs one-vs-all mode with 2 players: automatically moves presenter and the other player on guess', () => {
    const reducer = createGameReducer(makeSeededRng(23));
    const players = makePlayers([
      { id: 'p1', name: 'Lina' },
      { id: 'p2', name: 'Ramon' },
    ]);

    let state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: {
        ...DEFAULT_SETTINGS,
        mode: 'one-vs-all',
        boardLength: 'short',
        presenterPlayerId: 'p1',
      },
      players,
    });

    state = runToRoundResult(reducer, state, true);
    expect(state.pendingGuesserSelection).toBe(false);
    expect(state.roundResult?.guesserPlayerId).toBe('p2');
    expect(state.tokens.find((t) => t.id === 'p1')!.position).toBeGreaterThan(0);
    expect(state.tokens.find((t) => t.id === 'p2')!.position).toBe(1);

    state = reducer(state, { type: 'CONTINUE_AFTER_RESULT' });
    expect(state.players[state.activePlayerIndex].id).toBe('p1');
  });

  it('runs cooperative mode with one shared token and rotates players', () => {
    const reducer = createGameReducer(makeSeededRng(70));
    const players = makePlayers([
      { id: 'p1', name: 'Lina' },
      { id: 'p2', name: 'Ramon' },
      { id: 'p3', name: 'Mia' },
    ]);
    let state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, mode: 'cooperative', boardLength: 'short' },
      players,
    });

    expect(state.tokens).toHaveLength(1);
    expect(state.tokens[0]).toMatchObject({
      id: 'coop',
      label: 'Unser Elefant',
      color: 'blue',
      position: 0,
      memberIds: ['p1', 'p2', 'p3'],
    });

    state = reducer(state, { type: 'DRAW_CARD' });
    const firstExpected = findNextColorPosition(state.board, 0, state.currentCard!.color);
    state = reducer(state, { type: 'CONFIRM_EYES_CLOSED' });
    state = reducer(state, { type: 'SELECT_ACTIVITY', activity: 'mime' });
    state = reducer(state, { type: 'RESOLVE_ROUND', guessed: true });
    expect(state.tokens[0].position).toBe(firstExpected);

    state = reducer(state, { type: 'CONTINUE_AFTER_RESULT' });
    expect(getActivePlayer(state).id).toBe('p2');
    expect(state.tokens[0].position).toBe(firstExpected);
  });

  it('supports SKIP_CARD by discarding current card and staying in CARD_REVEAL', () => {
    const reducer = createGameReducer(makeSeededRng(80));
    let state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, boardLength: 'short' },
      players: DEFAULT_PLAYERS,
    });
    state = reducer(state, { type: 'DRAW_CARD' });
    state = reducer(state, { type: 'CONFIRM_EYES_CLOSED' });

    const skippedCard = state.currentCard!;
    const drawCountBefore = state.drawPile.length;
    state = reducer(state, { type: 'SKIP_CARD' });

    expect(state.phase).toBe('CARD_REVEAL');
    expect(state.currentCard).not.toBeNull();
    expect(state.currentCard!.id).not.toBe(skippedCard.id);
    expect(state.discardPile).toEqual([skippedCard]);
    expect(state.drawPile.length).toBe(drawCountBefore - 1);
  });

  it('detects VICTORY when a token reaches the lake (including tie with bonus guesser)', () => {
    const reducer = createGameReducer(makeSeededRng(90));
    const players = makePlayers([
      { id: 'p1', name: 'Lina' },
      { id: 'p2', name: 'Ramon' },
      { id: 'p3', name: 'Mia' },
    ]);
    let state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, mode: 'individual', boardLength: 'short' },
      players,
    });

    const lakeIndex = state.board.length - 1; // 13
    // Position p1 so any card color reaches lake (12 -> 13) and p3 one step before lake (12 -> 13)
    state = {
      ...state,
      tokens: state.tokens.map((t) =>
        t.id === 'p1' || t.id === 'p3' ? { ...t, position: lakeIndex - 1 } : t,
      ),
    };

    state = runToRoundResult(reducer, state, true);
    state = reducer(state, { type: 'CONFIRM_GUESSER', guesserPlayerId: 'p3' });
    expect(state.tokens.find((t) => t.id === 'p1')?.position).toBe(lakeIndex);
    expect(state.tokens.find((t) => t.id === 'p3')?.position).toBe(lakeIndex);

    state = reducer(state, { type: 'CONTINUE_AFTER_RESULT' });
    expect(state.phase).toBe('VICTORY');
    expect(state.winnerTokenIds.sort()).toEqual(['p1', 'p3']);
  });

  it('supports TOGGLE_SOUND, TOGGLE_VOICE, PLAY_AGAIN, and BACK_TO_SETUP', () => {
    const reducer = createGameReducer(makeSeededRng(100));
    let state = createInitialState();

    state = reducer(state, { type: 'TOGGLE_SOUND' });
    expect(state.settings.soundEnabled).toBe(false);
    state = reducer(state, { type: 'TOGGLE_VOICE' });
    expect(state.settings.voiceEnabled).toBe(false);

    const customSettings: GameSettings = {
      mode: 'cooperative',
      boardLength: 'long',
      timerSeconds: 90,
      soundEnabled: false,
      voiceEnabled: true,
    };
    const customPlayers = makePlayers([
      { id: 'x1', name: 'Eva' },
      { id: 'x2', name: 'Leo' },
    ]);
    state = reducer(state, { type: 'START_GAME', settings: customSettings, players: customPlayers });
    state = runToRoundResult(reducer, state, true);
    expect(state.roundsPlayed).toBe(1);

    state = reducer(state, { type: 'PLAY_AGAIN' });
    expect(state.phase).toBe('BOARD');
    expect(state.settings).toEqual({ ...customSettings, adultTimerSeconds: 30, boardTheme: 'meadow' });
    expect(state.players.map((p) => p.name)).toEqual(['Eva', 'Leo']);
    expect(state.roundsPlayed).toBe(0);
    expect(state.cardsGuessed).toBe(0);
    expect(state.tokens[0].position).toBe(0);

    state = reducer(state, { type: 'BACK_TO_SETUP' });
    expect(state.phase).toBe('SETUP');
    expect(state.settings).toEqual({ ...customSettings, adultTimerSeconds: 30, boardTheme: 'meadow' });
    expect(state.players.map((p) => p.name)).toEqual(['Eva', 'Leo']);
    expect(state.tokens).toEqual([]);
  });

  it('keeps the chosen board theme across START_GAME, PLAY_AGAIN and BACK_TO_SETUP', () => {
    const reducer = createGameReducer(makeSeededRng(7));
    let state = createInitialState();
    expect(state.settings.boardTheme).toBe('meadow');

    const theme: BoardTheme = 'disney-castle';
    const settings: GameSettings = { ...state.settings, mode: 'teams', boardTheme: theme };
    const players = makePlayers([
      { id: 'a', name: 'Anna' },
      { id: 'b', name: 'Ben' },
    ]);
    state = reducer(state, { type: 'START_GAME', settings, players });
    expect(state.settings.boardTheme).toBe(theme);
    state = reducer(state, { type: 'PLAY_AGAIN' });
    expect(state.settings.boardTheme).toBe(theme);
    state = reducer(state, { type: 'BACK_TO_SETUP' });
    expect(state.settings.boardTheme).toBe(theme);
  });

  it('exports default gameReducer usable directly', () => {
    const s0 = createInitialState();
    const s1 = gameReducer(s0, { type: 'TOGGLE_SOUND' });
    expect(s1.settings.soundEnabled).toBe(!s0.settings.soundEnabled);
  });

  it('propagates custom player figures in individual mode and defaults omitted figure to elephant', () => {
    const reducer = createGameReducer(makeSeededRng(110));
    const players = makePlayers([
      { id: 'p1', name: 'Lina', figure: 'unicorn' },
      { id: 'p2', name: 'Ramon', figure: 'gingerbread-man' },
      { id: 'p3', name: 'Mia', figure: 'gingerbread-woman' },
      { id: 'p4', name: 'Ben', figure: 'mother-gothel' },
      { id: 'p5', name: 'Leo' }, // omitted figure should default to 'elephant'
    ]);

    const state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, mode: 'individual', boardLength: 'short' },
      players,
    });

    expect(state.tokens.map((t) => ({ id: t.id, figure: t.figure }))).toEqual([
      { id: 'p1', figure: 'unicorn' },
      { id: 'p2', figure: 'gingerbread-man' },
      { id: 'p3', figure: 'gingerbread-woman' },
      { id: 'p4', figure: 'mother-gothel' },
      { id: 'p5', figure: 'elephant' },
    ]);
  });

  it('propagates settings.teamFigures onto team-1 and team-2 tokens and preserves them across resets', () => {
    const reducer = createGameReducer(makeSeededRng(120));
    const settings: GameSettings = {
      ...DEFAULT_SETTINGS,
      mode: 'teams',
      boardLength: 'short',
      teamFigures: { 'team-1': 'unicorn', 'team-2': 'mother-gothel' },
    };

    let state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings,
      players: DEFAULT_PLAYERS,
    });

    expect(state.tokens.map((t) => ({ id: t.id, figure: t.figure }))).toEqual([
      { id: 'team-1', figure: 'unicorn' },
      { id: 'team-2', figure: 'mother-gothel' },
    ]);

    state = reducer(state, { type: 'PLAY_AGAIN' });
    expect(state.tokens.map((t) => ({ id: t.id, figure: t.figure }))).toEqual([
      { id: 'team-1', figure: 'unicorn' },
      { id: 'team-2', figure: 'mother-gothel' },
    ]);

    state = reducer(state, { type: 'BACK_TO_SETUP' });
    expect(state.settings.teamFigures).toEqual({
      'team-1': 'unicorn',
      'team-2': 'mother-gothel',
    });
  });

  it('propagates settings.coopFigure onto cooperative token and updates label accordingly', () => {
    const reducer = createGameReducer(makeSeededRng(130));
    const customSettings: GameSettings = {
      ...DEFAULT_SETTINGS,
      mode: 'cooperative',
      boardLength: 'short',
      coopFigure: 'gingerbread-woman',
    };

    let state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: customSettings,
      players: DEFAULT_PLAYERS,
    });

    expect(state.tokens).toHaveLength(1);
    expect(state.tokens[0]).toMatchObject({
      id: 'coop',
      label: 'Unsere Figur',
      figure: 'gingerbread-woman',
    });

    state = reducer(state, { type: 'PLAY_AGAIN' });
    expect(state.tokens[0]).toMatchObject({
      id: 'coop',
      label: 'Unsere Figur',
      figure: 'gingerbread-woman',
    });

    state = reducer(state, { type: 'BACK_TO_SETUP' });
    expect(state.settings.coopFigure).toBe('gingerbread-woman');

    // Elephant keeps the original label
    const elephantState = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...customSettings, coopFigure: 'elephant' },
      players: DEFAULT_PLAYERS,
    });
    expect(elephantState.tokens[0]).toMatchObject({
      id: 'coop',
      label: 'Unser Elefant',
      figure: 'elephant',
    });
  });

  it('defaults player ageGroup to child and persists adult across START_GAME and PLAY_AGAIN', () => {
    const reducer = createGameReducer(makeSeededRng(140));
    const initial = createInitialState();
    expect(initial.settings.adultTimerSeconds).toBe(30);
    expect(initial.players.every((p) => p.ageGroup === 'child')).toBe(true);

    const mixedPlayers: Player[] = [
      { id: 'p1', name: 'Lina', teamId: 'team-1', elephantColor: 'blue' }, // omitted -> 'child'
      { id: 'p2', name: 'Papa', teamId: 'team-2', elephantColor: 'coral', ageGroup: 'adult' },
      { id: 'p3', name: 'Mia', teamId: 'team-1', elephantColor: 'sun', ageGroup: 'child' },
      { id: 'p4', name: 'Mama', teamId: 'team-2', elephantColor: 'mint', ageGroup: 'adult' },
    ];

    let state = reducer(initial, {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, timerSeconds: 0, adultTimerSeconds: 20 },
      players: mixedPlayers,
    });

    expect(state.settings.adultTimerSeconds).toBe(20);
    expect(state.players.map((p) => ({ id: p.id, ageGroup: p.ageGroup }))).toEqual([
      { id: 'p1', ageGroup: 'child' },
      { id: 'p2', ageGroup: 'adult' },
      { id: 'p3', ageGroup: 'child' },
      { id: 'p4', ageGroup: 'adult' },
    ]);
    expect(isAdultPlayer(state.players[0])).toBe(false);
    expect(isAdultPlayer(state.players[1])).toBe(true);

    state = reducer(state, { type: 'PLAY_AGAIN' });
    expect(state.settings.adultTimerSeconds).toBe(20);
    expect(state.players.map((p) => ({ id: p.id, ageGroup: p.ageGroup }))).toEqual([
      { id: 'p1', ageGroup: 'child' },
      { id: 'p2', ageGroup: 'adult' },
      { id: 'p3', ageGroup: 'child' },
      { id: 'p4', ageGroup: 'adult' },
    ]);
  });

  it('computes effective timer seconds separately for children and adults', () => {
    const child: Player = {
      id: 'c1',
      name: 'Lina',
      teamId: 'team-1',
      elephantColor: 'blue',
      ageGroup: 'child',
    };
    const adult: Player = {
      id: 'a1',
      name: 'Papa',
      teamId: 'team-2',
      elephantColor: 'coral',
      ageGroup: 'adult',
    };
    const omittedRole: Player = {
      id: 'c2',
      name: 'Ben',
      teamId: 'team-1',
      elephantColor: 'sun',
    };

    // Child timer off (0), adult timer default (30) when omitted
    const settingsOmittedAdult: GameSettings = {
      mode: 'teams',
      boardLength: 'medium',
      timerSeconds: 0,
      soundEnabled: true,
      voiceEnabled: true,
    };
    expect(getEffectiveTimerSeconds(child, settingsOmittedAdult)).toBe(0);
    expect(getEffectiveTimerSeconds(omittedRole, settingsOmittedAdult)).toBe(0);
    expect(getEffectiveTimerSeconds(adult, settingsOmittedAdult)).toBe(30);

    // Explicit adult timers 20 / 30 / 45 override child timer 0 or 90
    for (const adultTimer of [20, 30, 45] as const) {
      const settingsOff: GameSettings = {
        ...DEFAULT_SETTINGS,
        timerSeconds: 0,
        adultTimerSeconds: adultTimer,
      };
      expect(getEffectiveTimerSeconds(child, settingsOff)).toBe(0);
      expect(getEffectiveTimerSeconds(adult, settingsOff)).toBe(adultTimer);

      const settingsOn: GameSettings = {
        ...DEFAULT_SETTINGS,
        timerSeconds: 90,
        adultTimerSeconds: adultTimer,
      };
      expect(getEffectiveTimerSeconds(child, settingsOn)).toBe(90);
      expect(getEffectiveTimerSeconds(adult, settingsOn)).toBe(adultTimer);
    }
  });
});

describe('CARDS catalog integrity', () => {
  it('contains 144 cards with unique IDs, 36 per category, 36 per color, and valid ./cards/ paths', () => {
    expect(CARDS).toHaveLength(144);

    const uniqueIds = new Set(CARDS.map((card) => card.id));
    expect(uniqueIds.size).toBe(144);

    const categoryCounts: Record<string, number> = {};
    const colorCounts: Record<string, number> = {};
    for (const card of CARDS) {
      categoryCounts[card.category] = (categoryCounts[card.category] ?? 0) + 1;
      colorCounts[card.color] = (colorCounts[card.color] ?? 0) + 1;
      expect(card.imagePath.startsWith('./cards/')).toBe(true);
    }

    expect(categoryCounts).toEqual({
      animals: 36,
      actions: 36,
      objects: 36,
      'food-nature': 36,
    });
    expect(colorCounts).toEqual({
      red: 36,
      yellow: 36,
      green: 36,
      blue: 36,
    });
  });
});

describe('BOARD_THEMES catalog integrity', () => {
  it('offers 6 unique boards with complete goal texts', () => {
    expect(BOARD_THEMES).toHaveLength(6);
    const ids = BOARD_THEMES.map((t) => t.id);
    expect(new Set(ids).size).toBe(6);
    for (const theme of BOARD_THEMES) {
      expect(BOARD_THEME_MAP[theme.id]).toBe(theme);
      expect(theme.name.length).toBeGreaterThan(0);
      expect(theme.goalSign.length).toBeGreaterThan(0);
      expect(theme.goalTo.startsWith('bis ')).toBe(true);
    }
  });
});

describe('FIGURES catalog integrity', () => {
  const newDisneyFigures: FigureType[] = [
    'mickey',
    'minnie',
    'elsa',
    'olaf',
    'rapunzel',
    'simba',
    'stitch',
    'arielle',
  ];

  const pokemonFigures: FigureType[] = [
    'bisasam',
    'glumanda',
    'schiggy',
    'pikachu',
    'evoli',
  ];

  it('contains 58 figures across all 9 categories with unique IDs matching FIGURE_META_MAP', () => {
    expect(FIGURES).toHaveLength(58);

    const uniqueIds = new Set(FIGURES.map((fig) => fig.id));
    expect(uniqueIds.size).toBe(58);
    expect(Object.keys(FIGURE_META_MAP)).toHaveLength(58);

    const categoryCounts: Record<string, number> = {};
    for (const fig of FIGURES) {
      categoryCounts[fig.category] = (categoryCounts[fig.category] ?? 0) + 1;
      expect(FIGURE_META_MAP[fig.id]).toBe(fig);
    }

    expect(categoryCounts).toEqual({
      animals: 5,
      pokemon: 5,
      disney: 19,
      minecraft: 5,
      dinos: 5,
      kpop: 5,
      racers: 5,
      karls: 6,
      fantasy: 3,
    });
  });

  it('propagates all 8 new Disney figures onto tokens in individual, teams, and cooperative modes', () => {
    const reducer = createGameReducer(makeSeededRng(200));

    // Individual mode: verify all 8 figures propagate onto player tokens
    const individualPlayers = makePlayers(
      newDisneyFigures.map((figure, idx) => ({
        id: `d-${idx + 1}`,
        name: `Spieler ${idx + 1}`,
        figure,
      })),
    );
    const individualState = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, mode: 'individual', boardLength: 'short' },
      players: individualPlayers,
    });
    expect(individualState.tokens.map((t) => t.figure)).toEqual(newDisneyFigures);

    // Teams mode: verify all 8 figures propagate as pairs onto team-1 and team-2 tokens
    for (let i = 0; i < newDisneyFigures.length; i += 2) {
      const team1Fig = newDisneyFigures[i];
      const team2Fig = newDisneyFigures[i + 1];
      const teamState = reducer(createInitialState(), {
        type: 'START_GAME',
        settings: {
          ...DEFAULT_SETTINGS,
          mode: 'teams',
          boardLength: 'short',
          teamFigures: { 'team-1': team1Fig, 'team-2': team2Fig },
        },
        players: DEFAULT_PLAYERS,
      });
      expect(teamState.tokens.map((t) => ({ id: t.id, figure: t.figure }))).toEqual([
        { id: 'team-1', figure: team1Fig },
        { id: 'team-2', figure: team2Fig },
      ]);
    }

    // Cooperative mode: verify each of the 8 figures propagates onto the single coop token
    for (const coopFigure of newDisneyFigures) {
      const coopState = reducer(createInitialState(), {
        type: 'START_GAME',
        settings: {
          ...DEFAULT_SETTINGS,
          mode: 'cooperative',
          boardLength: 'short',
          coopFigure,
        },
        players: DEFAULT_PLAYERS,
      });
      expect(coopState.tokens).toHaveLength(1);
      expect(coopState.tokens[0]).toMatchObject({
        id: 'coop',
        label: 'Unsere Figur',
        figure: coopFigure,
      });
    }
  });

  it('propagates all 5 Pokémon figures onto tokens in individual, teams, and cooperative modes', () => {
    const reducer = createGameReducer(makeSeededRng(300));

    // Individual mode: verify all 5 Pokémon figures propagate onto player tokens
    const individualPlayers = makePlayers(
      pokemonFigures.map((figure, idx) => ({
        id: `pk-${idx + 1}`,
        name: `Trainer ${idx + 1}`,
        figure,
      })),
    );
    const individualState = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, mode: 'individual', boardLength: 'short' },
      players: individualPlayers,
    });
    expect(individualState.tokens.map((t) => t.figure)).toEqual(pokemonFigures);

    // Teams mode: verify all 5 Pokémon figures propagate onto team-1 and team-2 tokens
    for (let i = 0; i < pokemonFigures.length; i += 2) {
      const team1Fig = pokemonFigures[i];
      const team2Fig = pokemonFigures[(i + 1) % pokemonFigures.length];
      const teamState = reducer(createInitialState(), {
        type: 'START_GAME',
        settings: {
          ...DEFAULT_SETTINGS,
          mode: 'teams',
          boardLength: 'short',
          teamFigures: { 'team-1': team1Fig, 'team-2': team2Fig },
        },
        players: DEFAULT_PLAYERS,
      });
      expect(teamState.tokens.map((t) => ({ id: t.id, figure: t.figure }))).toEqual([
        { id: 'team-1', figure: team1Fig },
        { id: 'team-2', figure: team2Fig },
      ]);
    }

    // Cooperative mode: verify each of the 5 Pokémon figures propagates onto the single coop token
    for (const coopFigure of pokemonFigures) {
      const coopState = reducer(createInitialState(), {
        type: 'START_GAME',
        settings: {
          ...DEFAULT_SETTINGS,
          mode: 'cooperative',
          boardLength: 'short',
          coopFigure,
        },
        players: DEFAULT_PLAYERS,
      });
      expect(coopState.tokens).toHaveLength(1);
      expect(coopState.tokens[0]).toMatchObject({
        id: 'coop',
        label: 'Unsere Figur',
        figure: coopFigure,
      });
    }
  });

  it('supports up to 10 players with 10 distinct colors and new world figures', () => {
    const reducer = createGameReducer(makeSeededRng(99));
    const colors: Array<Player['elephantColor']> = [
      'blue', 'coral', 'sun', 'mint', 'purple', 'orange', 'pink', 'teal', 'lime', 'indigo',
    ];
    const figs: FigureType[] = [
      'mc-steve', 'mc-creeper', 'dino-trex', 'dino-triceratops',
      'kpop-rumi', 'kpop-derpy', 'racer-flame', 'moto-cross',
      'karls-karlchen', 'karls-poggy',
    ];
    const players: Player[] = colors.map((color, idx) => ({
      id: `p${idx + 1}`,
      name: `Spieler ${idx + 1}`,
      teamId: idx % 2 === 0 ? 'team-1' : 'team-2',
      elephantColor: color,
      figure: figs[idx],
      ageGroup: 'child',
    }));

    let state = reducer(createInitialState(), {
      type: 'START_GAME',
      settings: { ...DEFAULT_SETTINGS, mode: 'individual', boardLength: 'medium' },
      players,
    });

    expect(state.tokens).toHaveLength(10);
    expect(state.tokens.map((t) => t.color)).toEqual(colors);
    expect(state.tokens.map((t) => t.figure)).toEqual(figs);

    state = reducer(state, { type: 'DRAW_CARD' });
    state = reducer(state, { type: 'CONFIRM_EYES_CLOSED' });
    state = reducer(state, { type: 'SELECT_ACTIVITY', activity: 'draw' });
    state = reducer(state, { type: 'RESOLVE_ROUND', guessed: true });
    expect(state.pendingGuesserSelection).toBe(true);
    state = reducer(state, { type: 'CONFIRM_GUESSER', guesserPlayerId: 'p10' });
    expect(state.tokens[0].position).toBeGreaterThan(0);
    expect(state.tokens[9].position).toBe(1);
  });
});