import {
  TRIVIA_CATEGORIES,
  TRIVIA_QUESTIONS,
  type TriviaAgeGroup,
  type TriviaCategoryId,
  type TriviaQuestion,
} from '../data/triviaQuestions';
import type { ElephantColor, FigureType } from '../types/game';

export interface TriviaPlayer {
  id: string;
  name: string;
  elephantColor: ElephantColor;
  figure: FigureType;
  ageGroup: TriviaAgeGroup;
  wedges: TriviaCategoryId[];
}

export type TriviaPhase =
  | 'SETUP'
  | 'WHEEL'
  | 'CHOOSE_CATEGORY'
  | 'QUESTION'
  | 'ANSWER_FEEDBACK'
  | 'VICTORY';

export type WheelSlot = TriviaCategoryId | 'joker';

export interface ActiveTriviaQuestion extends TriviaQuestion {
  /** Shuffled display options so the correct answer is in a random slot. */
  shuffledOptions: string[];
  shuffledCorrectIndex: number;
}

export interface TriviaState {
  phase: TriviaPhase;
  players: TriviaPlayer[];
  activePlayerIndex: number;
  usedQuestionIds: string[];
  lastSpinSlot: WheelSlot | null;
  activeQuestion: ActiveTriviaQuestion | null;
  selectedOptionIndex: number | null;
  lastAnswerCorrect: boolean | null;
  lastWonWedge: TriviaCategoryId | null;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  roundsPlayed: number;
}

export type TriviaAction =
  | {
      type: 'START_TRIVIA';
      players: Array<Omit<TriviaPlayer, 'wedges'>>;
      soundEnabled: boolean;
      voiceEnabled: boolean;
    }
  | { type: 'SPIN_WHEEL'; forcedSlot?: WheelSlot }
  | { type: 'PICK_CATEGORY'; category: TriviaCategoryId }
  | { type: 'ANSWER_QUESTION'; optionIndex: number }
  | { type: 'NEXT_TURN' }
  | { type: 'PLAY_AGAIN' }
  | { type: 'BACK_TO_SETUP' }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'TOGGLE_VOICE' };

export const WHEEL_SLOTS: WheelSlot[] = [
  ...TRIVIA_CATEGORIES.map((c) => c.id),
  'joker',
];

export const DEFAULT_TRIVIA_PLAYERS: Array<Omit<TriviaPlayer, 'wedges'>> = [
  { id: 'tp1', name: 'Lina', elephantColor: 'blue', figure: 'unicorn', ageGroup: 'age6' },
  { id: 'tp2', name: 'Ramon', elephantColor: 'coral', figure: 'dino-trex', ageGroup: 'age10' },
  { id: 'tp3', name: 'Mama', elephantColor: 'purple', figure: 'kpop-rumi', ageGroup: 'adult' },
];

export function createInitialTriviaState(soundEnabled = true, voiceEnabled = true): TriviaState {
  return {
    phase: 'SETUP',
    players: DEFAULT_TRIVIA_PLAYERS.map((p) => ({ ...p, wedges: [] })),
    activePlayerIndex: 0,
    usedQuestionIds: [],
    lastSpinSlot: null,
    activeQuestion: null,
    selectedOptionIndex: null,
    lastAnswerCorrect: null,
    lastWonWedge: null,
    soundEnabled,
    voiceEnabled,
    roundsPlayed: 0,
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickQuestionForPlayer(
  ageGroup: TriviaAgeGroup,
  category: TriviaCategoryId,
  usedQuestionIds: string[],
  rng: () => number,
): { question: ActiveTriviaQuestion; nextUsedIds: string[] } {
  const pool = TRIVIA_QUESTIONS.filter(
    (q) => q.ageGroup === ageGroup && q.category === category,
  );
  const usedSet = new Set(usedQuestionIds);
  let candidates = pool.filter((q) => !usedSet.has(q.id));
  let nextUsed = [...usedQuestionIds];

  if (candidates.length === 0) {
    // Reset only this age+category slice so we never run out of questions
    const poolIds = new Set(pool.map((q) => q.id));
    nextUsed = nextUsed.filter((id) => !poolIds.has(id));
    candidates = pool;
  }

  const chosen = candidates[Math.floor(rng() * candidates.length)] ?? pool[0];
  const indexed = chosen.options.map((text, idx) => ({ text, isCorrect: idx === chosen.correctIndex }));
  const shuffled = shuffleWithRng(indexed, rng);

  return {
    question: {
      ...chosen,
      shuffledOptions: shuffled.map((o) => o.text),
      shuffledCorrectIndex: shuffled.findIndex((o) => o.isCorrect),
    },
    nextUsedIds: [...nextUsed, chosen.id],
  };
}

export function createTriviaReducer(
  rng: () => number = Math.random,
): (state: TriviaState, action: TriviaAction) => TriviaState {
  return function reducer(state: TriviaState, action: TriviaAction): TriviaState {
    switch (action.type) {
      case 'START_TRIVIA': {
        const players: TriviaPlayer[] = action.players.slice(0, 10).map((p) => ({
          ...p,
          wedges: [],
        }));
        return {
          ...state,
          phase: 'WHEEL',
          players,
          activePlayerIndex: 0,
          usedQuestionIds: [],
          lastSpinSlot: null,
          activeQuestion: null,
          selectedOptionIndex: null,
          lastAnswerCorrect: null,
          lastWonWedge: null,
          soundEnabled: action.soundEnabled,
          voiceEnabled: action.voiceEnabled,
          roundsPlayed: 0,
        };
      }

      case 'SPIN_WHEEL': {
        if (state.phase !== 'WHEEL') return state;
        const player = state.players[state.activePlayerIndex];
        if (!player) return state;

        const slot =
          action.forcedSlot ?? WHEEL_SLOTS[Math.floor(rng() * WHEEL_SLOTS.length)];

        if (slot === 'joker') {
          return {
            ...state,
            phase: 'CHOOSE_CATEGORY',
            lastSpinSlot: 'joker',
            activeQuestion: null,
            selectedOptionIndex: null,
            lastAnswerCorrect: null,
            lastWonWedge: null,
          };
        }

        const { question, nextUsedIds } = pickQuestionForPlayer(
          player.ageGroup,
          slot,
          state.usedQuestionIds,
          rng,
        );

        return {
          ...state,
          phase: 'QUESTION',
          lastSpinSlot: slot,
          usedQuestionIds: nextUsedIds,
          activeQuestion: question,
          selectedOptionIndex: null,
          lastAnswerCorrect: null,
          lastWonWedge: null,
        };
      }

      case 'PICK_CATEGORY': {
        if (state.phase !== 'CHOOSE_CATEGORY') return state;
        const player = state.players[state.activePlayerIndex];
        if (!player) return state;

        const { question, nextUsedIds } = pickQuestionForPlayer(
          player.ageGroup,
          action.category,
          state.usedQuestionIds,
          rng,
        );

        return {
          ...state,
          phase: 'QUESTION',
          usedQuestionIds: nextUsedIds,
          activeQuestion: question,
          selectedOptionIndex: null,
          lastAnswerCorrect: null,
          lastWonWedge: null,
        };
      }

      case 'ANSWER_QUESTION': {
        if (state.phase !== 'QUESTION' || !state.activeQuestion) return state;
        const player = state.players[state.activePlayerIndex];
        if (!player) return state;

        const isCorrect = action.optionIndex === state.activeQuestion.shuffledCorrectIndex;
        const cat = state.activeQuestion.category;
        const gainedWedge = isCorrect && !player.wedges.includes(cat) ? cat : null;

        const players = state.players.map((p, idx) =>
          idx === state.activePlayerIndex && gainedWedge
            ? { ...p, wedges: [...p.wedges, gainedWedge] }
            : p,
        );

        return {
          ...state,
          phase: 'ANSWER_FEEDBACK',
          players,
          selectedOptionIndex: action.optionIndex,
          lastAnswerCorrect: isCorrect,
          lastWonWedge: gainedWedge,
          roundsPlayed: state.roundsPlayed + 1,
        };
      }

      case 'NEXT_TURN': {
        if (state.phase !== 'ANSWER_FEEDBACK') return state;
        const player = state.players[state.activePlayerIndex];
        if (player && player.wedges.length >= TRIVIA_CATEGORIES.length) {
          return {
            ...state,
            phase: 'VICTORY',
            activeQuestion: null,
          };
        }

        const nextPlayerIndex = state.lastAnswerCorrect
          ? state.activePlayerIndex
          : (state.activePlayerIndex + 1) % Math.max(1, state.players.length);

        return {
          ...state,
          phase: 'WHEEL',
          activePlayerIndex: nextPlayerIndex,
          activeQuestion: null,
          selectedOptionIndex: null,
          lastAnswerCorrect: null,
          lastWonWedge: null,
          lastSpinSlot: null,
        };
      }

      case 'PLAY_AGAIN':
        return {
          ...state,
          phase: 'WHEEL',
          players: state.players.map((p) => ({ ...p, wedges: [] })),
          activePlayerIndex: 0,
          usedQuestionIds: [],
          lastSpinSlot: null,
          activeQuestion: null,
          selectedOptionIndex: null,
          lastAnswerCorrect: null,
          lastWonWedge: null,
          roundsPlayed: 0,
        };

      case 'BACK_TO_SETUP':
        return {
          ...state,
          phase: 'SETUP',
          players: state.players.map((p) => ({ ...p, wedges: [] })),
          activePlayerIndex: 0,
          lastSpinSlot: null,
          activeQuestion: null,
          selectedOptionIndex: null,
          lastAnswerCorrect: null,
          lastWonWedge: null,
          roundsPlayed: 0,
        };

      case 'TOGGLE_SOUND':
        return { ...state, soundEnabled: !state.soundEnabled };

      case 'TOGGLE_VOICE':
        return { ...state, voiceEnabled: !state.voiceEnabled };

      default:
        return state;
    }
  };
}

export const triviaReducer = createTriviaReducer();
