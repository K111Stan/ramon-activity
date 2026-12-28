import { CARDS } from '../data/cards';
import { DEFAULT_INDIVIDUAL_FIGURES } from '../data/figures';
import type {
  ElephantToken,
  GameAction,
  GameSettings,
  GameState,
  Player,
} from '../types/game';
import { advanceBySteps, createBoard, findNextColorPosition } from './board';
import { drawNextCard, shuffleCards } from './deck';

export const DEFAULT_SETTINGS: GameSettings = {
  mode: 'teams',
  boardLength: 'medium',
  boardTheme: 'meadow',
  timerSeconds: 0,
  adultTimerSeconds: 30,
  soundEnabled: true,
  voiceEnabled: true,
  teamFigures: { 'team-1': 'elephant', 'team-2': 'elephant' },
  coopFigure: 'elephant',
};

export const DEFAULT_PLAYERS: Player[] = [
  { id: 'p1', name: 'Lina', teamId: 'team-1', elephantColor: 'blue', figure: DEFAULT_INDIVIDUAL_FIGURES[0], ageGroup: 'child' },
  { id: 'p2', name: 'Ramon', teamId: 'team-2', elephantColor: 'coral', figure: DEFAULT_INDIVIDUAL_FIGURES[1], ageGroup: 'child' },
  { id: 'p3', name: 'Mia', teamId: 'team-1', elephantColor: 'sun', figure: DEFAULT_INDIVIDUAL_FIGURES[2], ageGroup: 'child' },
  { id: 'p4', name: 'Ben', teamId: 'team-2', elephantColor: 'mint', figure: DEFAULT_INDIVIDUAL_FIGURES[3], ageGroup: 'child' },
];

export function isAdultPlayer(player: Player): boolean {
  return player.ageGroup === 'adult';
}

export function getEffectiveTimerSeconds(player: Player, settings: GameSettings): number {
  if (isAdultPlayer(player)) {
    return settings.adultTimerSeconds ?? 30;
  }
  return settings.timerSeconds;
}

export function createInitialState(): GameState {
  return {
    phase: 'SETUP',
    settings: {
      ...DEFAULT_SETTINGS,
      ...(DEFAULT_SETTINGS.teamFigures ? { teamFigures: { ...DEFAULT_SETTINGS.teamFigures } } : {}),
    },
    players: DEFAULT_PLAYERS.map((player) => ({ ...player })),
    tokens: [],
    board: createBoard(DEFAULT_SETTINGS.boardLength),
    drawPile: [],
    discardPile: [],
    activePlayerIndex: 0,
    teamTurnCounters: { 'team-1': 0, 'team-2': 0 },
    activeTeamIndex: 0,
    currentCard: null,
    currentActivity: null,
    pendingGuesserSelection: false,
    roundResult: null,
    winnerTokenIds: [],
    roundsPlayed: 0,
    cardsGuessed: 0,
  };
}

export function getActivePlayer(state: GameState): Player {
  return state.players[state.activePlayerIndex] ?? state.players[0];
}

export function getOtherPlayers(state: GameState): Player[] {
  const active = getActivePlayer(state);
  if (!active) return [];
  return state.players.filter((player) => player.id !== active.id);
}

function snapshotPositions(tokens: ElephantToken[]): Record<string, number> {
  const positions: Record<string, number> = {};
  for (const token of tokens) {
    positions[token.id] = token.position;
  }
  return positions;
}

function normalizeTeamPlayers(players: Player[]): {
  normalizedPlayers: Player[];
  team1Ids: string[];
  team2Ids: string[];
} {
  const groups = new Map<string, Player[]>();
  for (const player of players) {
    const list = groups.get(player.teamId) ?? [];
    list.push(player);
    groups.set(player.teamId, list);
  }

  let normalizedPlayers: Player[];
  if (groups.size === 2) {
    const teamKeys = Array.from(groups.keys());
    const hasExplicit = groups.has('team-1') && groups.has('team-2');
    const firstTeamKey = hasExplicit ? 'team-1' : teamKeys[0];

    normalizedPlayers = players.map((player) => ({
      ...player,
      teamId: player.teamId === firstTeamKey ? 'team-1' : 'team-2',
    }));
  } else {
    normalizedPlayers = players.map((player, index) => ({
      ...player,
      teamId: index % 2 === 0 ? 'team-1' : 'team-2',
    }));
  }

  const team1Ids = normalizedPlayers
    .filter((player) => player.teamId === 'team-1')
    .map((player) => player.id);
  const team2Ids = normalizedPlayers
    .filter((player) => player.teamId === 'team-2')
    .map((player) => player.id);

  return { normalizedPlayers, team1Ids, team2Ids };
}

function startGame(
  settings: GameSettings,
  players: Player[],
  rng: () => number,
): GameState {
  const safePlayers: Player[] =
    players.length > 0
      ? players.map((p) => ({ ...p, ageGroup: p.ageGroup ?? 'child' }))
      : DEFAULT_PLAYERS.map((p) => ({ ...p, ageGroup: p.ageGroup ?? 'child' }));
  const board = createBoard(settings.boardLength);
  const drawPile = shuffleCards(CARDS, rng);

  let finalPlayers = safePlayers;
  let tokens: ElephantToken[];
  let teamTurnCounters: Record<string, number> = {};
  let activeTeamIndex = 0;
  let activePlayerIndex = 0;

  if (settings.mode === 'teams') {
    const { normalizedPlayers, team1Ids, team2Ids } = normalizeTeamPlayers(safePlayers);
    finalPlayers = normalizedPlayers;
    tokens = [
      {
        id: 'team-1',
        label: 'Team 1',
        color: 'blue',
        figure: settings.teamFigures?.['team-1'] ?? 'elephant',
        position: 0,
        memberIds: team1Ids,
      },
      {
        id: 'team-2',
        label: 'Team 2',
        color: 'coral',
        figure: settings.teamFigures?.['team-2'] ?? 'elephant',
        position: 0,
        memberIds: team2Ids,
      },
    ];
    teamTurnCounters = { 'team-1': 0, 'team-2': 0 };
    activeTeamIndex = 0;
    const firstPlayerId = team1Ids[0];
    const foundIndex = finalPlayers.findIndex((player) => player.id === firstPlayerId);
    activePlayerIndex = foundIndex >= 0 ? foundIndex : 0;
  } else if (settings.mode === 'individual' || settings.mode === 'one-vs-all') {
    tokens = finalPlayers.map((player) => ({
      id: player.id,
      label: player.name,
      color: player.elephantColor,
      figure: player.figure ?? 'elephant',
      position: 0,
      memberIds: [player.id],
    }));
    if (settings.mode === 'one-vs-all' && settings.presenterPlayerId) {
      const presenterIdx = finalPlayers.findIndex((p) => p.id === settings.presenterPlayerId);
      activePlayerIndex = presenterIdx >= 0 ? presenterIdx : 0;
    }
  } else {
    const coopFigure = settings.coopFigure ?? 'elephant';
    tokens = [
      {
        id: 'coop',
        label: settings.coopFigure && settings.coopFigure !== 'elephant' ? 'Unsere Figur' : 'Unser Elefant',
        color: 'blue',
        figure: coopFigure,
        position: 0,
        memberIds: finalPlayers.map((player) => player.id),
      },
    ];
  }

  return {
    phase: 'BOARD',
    settings: {
      ...settings,
      boardTheme: settings.boardTheme ?? 'meadow',
      adultTimerSeconds: settings.adultTimerSeconds ?? 30,
      ...(settings.mode === 'one-vs-all'
        ? { presenterPlayerId: finalPlayers[activePlayerIndex]?.id }
        : {}),
      ...(settings.teamFigures ? { teamFigures: { ...settings.teamFigures } } : {}),
    },
    players: finalPlayers,
    tokens,
    board,
    drawPile,
    discardPile: [],
    activePlayerIndex,
    teamTurnCounters,
    activeTeamIndex,
    currentCard: null,
    currentActivity: null,
    pendingGuesserSelection: false,
    roundResult: null,
    winnerTokenIds: [],
    roundsPlayed: 0,
    cardsGuessed: 0,
  };
}

export function createGameReducer(
  rng: () => number = Math.random,
): (state: GameState, action: GameAction) => GameState {
  return function reducer(state: GameState, action: GameAction): GameState {
    switch (action.type) {
      case 'START_GAME':
        return startGame(action.settings, action.players, rng);

      case 'PLAY_AGAIN':
        return startGame(state.settings, state.players, rng);

      case 'BACK_TO_SETUP':
        return {
          ...state,
          phase: 'SETUP',
          tokens: [],
          board: createBoard(state.settings.boardLength),
          drawPile: [],
          discardPile: [],
          activePlayerIndex: 0,
          teamTurnCounters: { 'team-1': 0, 'team-2': 0 },
          activeTeamIndex: 0,
          currentCard: null,
          currentActivity: null,
          pendingGuesserSelection: false,
          roundResult: null,
          winnerTokenIds: [],
          roundsPlayed: 0,
          cardsGuessed: 0,
        };

      case 'TOGGLE_SOUND':
        return {
          ...state,
          settings: {
            ...state.settings,
            soundEnabled: !state.settings.soundEnabled,
          },
        };

      case 'TOGGLE_VOICE':
        return {
          ...state,
          settings: {
            ...state.settings,
            voiceEnabled: !state.settings.voiceEnabled,
          },
        };

      case 'DRAW_CARD': {
        if (state.phase !== 'BOARD') return state;
        const { card, drawPile, discardPile } = drawNextCard(
          state.drawPile,
          state.discardPile,
          CARDS,
          rng,
        );
        return {
          ...state,
          phase: 'EYES_CLOSED',
          drawPile,
          discardPile,
          currentCard: card,
          currentActivity: null,
          pendingGuesserSelection: false,
          roundResult: null,
        };
      }

      case 'CONFIRM_EYES_CLOSED': {
        if (state.phase !== 'EYES_CLOSED') return state;
        return {
          ...state,
          phase: 'CARD_REVEAL',
        };
      }

      case 'SKIP_CARD': {
        if (state.phase !== 'CARD_REVEAL' || !state.currentCard) return state;
        const updatedDiscard = [...state.discardPile, state.currentCard];
        const { card, drawPile, discardPile } = drawNextCard(
          state.drawPile,
          updatedDiscard,
          CARDS,
          rng,
        );
        return {
          ...state,
          drawPile,
          discardPile,
          currentCard: card,
        };
      }

      case 'SELECT_ACTIVITY': {
        if (state.phase !== 'CARD_REVEAL') return state;
        return {
          ...state,
          phase: 'ACTION_PHASE',
          currentActivity: action.activity,
        };
      }

      case 'RESOLVE_ROUND': {
        if (state.phase !== 'ACTION_PHASE' || !state.currentCard || !state.currentActivity) {
          return state;
        }

        const activePlayer = getActivePlayer(state);
        const card = state.currentCard;
        const activity = state.currentActivity;
        const discardPile = [...state.discardPile, card];
        const roundsPlayed = state.roundsPlayed + 1;
        const cardsGuessed = state.cardsGuessed + (action.guessed ? 1 : 0);
        const previousPositions = snapshotPositions(state.tokens);

        if (
          action.guessed &&
          (state.settings.mode === 'individual' || state.settings.mode === 'one-vs-all') &&
          state.players.length > 2
        ) {
          return {
            ...state,
            phase: 'ROUND_RESULT',
            discardPile,
            roundsPlayed,
            cardsGuessed,
            pendingGuesserSelection: true,
            roundResult: {
              guessed: true,
              card,
              activity,
              actorPlayerId: activePlayer.id,
              movedTokenIds: [],
              previousPositions,
              newPositions: { ...previousPositions },
            },
          };
        }

        if (!action.guessed) {
          return {
            ...state,
            phase: 'ROUND_RESULT',
            discardPile,
            roundsPlayed,
            cardsGuessed,
            pendingGuesserSelection: false,
            roundResult: {
              guessed: false,
              card,
              activity,
              actorPlayerId: activePlayer.id,
              movedTokenIds: [],
              previousPositions,
              newPositions: { ...previousPositions },
            },
          };
        }

        const twoPlayerOneVsAllGuesserId =
          state.settings.mode === 'one-vs-all'
            ? state.players.find((player) => player.id !== activePlayer.id)?.id
            : undefined;

        const movedTokenIds: string[] = [];
        const tokens = state.tokens.map((token) => {
          if (token.memberIds.includes(activePlayer.id)) {
            const nextPosition = findNextColorPosition(state.board, token.position, card.color);
            if (nextPosition !== token.position) {
              movedTokenIds.push(token.id);
            }
            return {
              ...token,
              position: nextPosition,
            };
          }

          if (twoPlayerOneVsAllGuesserId && token.memberIds.includes(twoPlayerOneVsAllGuesserId)) {
            const nextPosition = advanceBySteps(state.board, token.position, 1);
            if (nextPosition !== token.position) {
              movedTokenIds.push(token.id);
            }
            return {
              ...token,
              position: nextPosition,
            };
          }

          return token;
        });
        const newPositions = snapshotPositions(tokens);

        return {
          ...state,
          phase: 'ROUND_RESULT',
          tokens,
          discardPile,
          roundsPlayed,
          cardsGuessed,
          pendingGuesserSelection: false,
          roundResult: {
            guessed: true,
            card,
            activity,
            actorPlayerId: activePlayer.id,
            ...(twoPlayerOneVsAllGuesserId ? { guesserPlayerId: twoPlayerOneVsAllGuesserId } : {}),
            movedTokenIds,
            previousPositions,
            newPositions,
          },
        };
      }

      case 'CONFIRM_GUESSER': {
        if (
          state.phase !== 'ROUND_RESULT' ||
          !state.pendingGuesserSelection ||
          !state.currentCard ||
          !state.currentActivity
        ) {
          return state;
        }

        const activePlayer = getActivePlayer(state);
        const card = state.currentCard;
        const activity = state.currentActivity;
        const previousPositions = snapshotPositions(state.tokens);

        const validGuesserId =
          action.guesserPlayerId && action.guesserPlayerId !== activePlayer.id
            ? state.players.find((player) => player.id === action.guesserPlayerId)?.id
            : undefined;

        const movedTokenIds: string[] = [];
        const tokens = state.tokens.map((token) => {
          if (token.memberIds.includes(activePlayer.id)) {
            const nextPosition = findNextColorPosition(state.board, token.position, card.color);
            if (nextPosition !== token.position) {
              movedTokenIds.push(token.id);
            }
            return { ...token, position: nextPosition };
          }

          if (validGuesserId && token.memberIds.includes(validGuesserId)) {
            const nextPosition = advanceBySteps(state.board, token.position, 1);
            if (nextPosition !== token.position) {
              movedTokenIds.push(token.id);
            }
            return { ...token, position: nextPosition };
          }

          return token;
        });

        const newPositions = snapshotPositions(tokens);

        return {
          ...state,
          tokens,
          pendingGuesserSelection: false,
          roundResult: {
            guessed: true,
            card,
            activity,
            actorPlayerId: activePlayer.id,
            guesserPlayerId: validGuesserId,
            movedTokenIds,
            previousPositions,
            newPositions,
          },
        };
      }

      case 'CONTINUE_AFTER_RESULT': {
        if (state.phase !== 'ROUND_RESULT' || state.pendingGuesserSelection) {
          return state;
        }

        const lakeIndex = state.board.length - 1;
        const winnerTokenIds = state.tokens
          .filter((token) => token.position >= lakeIndex)
          .map((token) => token.id);

        if (winnerTokenIds.length > 0) {
          return {
            ...state,
            phase: 'VICTORY',
            winnerTokenIds,
            currentCard: null,
            currentActivity: null,
            roundResult: null,
            pendingGuesserSelection: false,
          };
        }

        if (state.settings.mode === 'teams' && state.tokens.length >= 2) {
          const currentTeamToken = state.tokens[state.activeTeamIndex] ?? state.tokens[0];
          const nextTeamTurnCounters: Record<string, number> = {
            ...state.teamTurnCounters,
            [currentTeamToken.id]: (state.teamTurnCounters[currentTeamToken.id] ?? 0) + 1,
          };
          const nextTeamIndex = (state.activeTeamIndex + 1) % state.tokens.length;
          const nextTeamToken = state.tokens[nextTeamIndex];
          const nextCounter = nextTeamTurnCounters[nextTeamToken.id] ?? 0;
          const nextMemberIds = nextTeamToken.memberIds;
          const nextPlayerId =
            nextMemberIds.length > 0
              ? nextMemberIds[nextCounter % nextMemberIds.length]
              : state.players[0]?.id;
          const foundIndex = state.players.findIndex((player) => player.id === nextPlayerId);
          const nextPlayerIndex =
            foundIndex >= 0
              ? foundIndex
              : state.players.length > 0
                ? (state.activePlayerIndex + 1) % state.players.length
                : 0;

          return {
            ...state,
            phase: 'BOARD',
            currentCard: null,
            currentActivity: null,
            roundResult: null,
            pendingGuesserSelection: false,
            activeTeamIndex: nextTeamIndex,
            teamTurnCounters: nextTeamTurnCounters,
            activePlayerIndex: nextPlayerIndex,
          };
        }

        const nextPlayerIndex =
          state.settings.mode === 'one-vs-all'
            ? state.activePlayerIndex
            : state.players.length > 0
              ? (state.activePlayerIndex + 1) % state.players.length
              : 0;

        return {
          ...state,
          phase: 'BOARD',
          currentCard: null,
          currentActivity: null,
          roundResult: null,
          pendingGuesserSelection: false,
          activePlayerIndex: nextPlayerIndex,
        };
      }

      default:
        return state;
    }
  };
}

export const gameReducer = createGameReducer();
