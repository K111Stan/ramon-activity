import { describe, expect, it } from 'vitest';
import {
  TRIVIA_AGE_ORDER,
  TRIVIA_CATEGORIES,
  TRIVIA_QUESTIONS,
} from '../data/triviaQuestions';
import { createInitialTriviaState, createTriviaReducer } from './triviaReducer';

function makeRng(seed = 13) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('TRIVIA_QUESTIONS catalog integrity', () => {
  it('contains 150 valid questions (5 per category per age tier: 4, 6, 10, 14, adult)', () => {
    expect(TRIVIA_QUESTIONS).toHaveLength(150);

    const ids = new Set(TRIVIA_QUESTIONS.map((q) => q.id));
    expect(ids.size).toBe(150);

    for (const age of TRIVIA_AGE_ORDER) {
      for (const cat of TRIVIA_CATEGORIES) {
        const subset = TRIVIA_QUESTIONS.filter(
          (q) => q.ageGroup === age && q.category === cat.id,
        );
        expect(subset).toHaveLength(5);
      }
    }

    for (const q of TRIVIA_QUESTIONS) {
      expect(q.question.length).toBeGreaterThan(5);
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
      expect(q.funFact.length).toBeGreaterThan(5);
    }
  });
});

describe('triviaReducer', () => {
  it('serves age-matched questions per player and collects wedges until victory', () => {
    const reducer = createTriviaReducer(makeRng(42));
    let state = createInitialTriviaState();

    state = reducer(state, {
      type: 'START_TRIVIA',
      players: [
        { id: 'p1', name: 'Lina', elephantColor: 'blue', figure: 'unicorn', ageGroup: 'age4' },
        { id: 'p2', name: 'Papa', elephantColor: 'coral', figure: 'dino-trex', ageGroup: 'adult' },
      ],
      soundEnabled: true,
      voiceEnabled: true,
    });

    expect(state.phase).toBe('WHEEL');
    expect(state.players).toHaveLength(2);

    // Active player is age4 -> must receive an age4 question
    state = reducer(state, { type: 'SPIN_WHEEL', forcedSlot: 'nature' });
    expect(state.phase).toBe('QUESTION');
    expect(state.activeQuestion?.ageGroup).toBe('age4');
    expect(state.activeQuestion?.category).toBe('nature');

    // Wrong answer -> no wedge gained, moves to next player (adult)
    const wrongIdx = (state.activeQuestion!.shuffledCorrectIndex + 1) % state.activeQuestion!.shuffledOptions.length;
    state = reducer(state, { type: 'ANSWER_QUESTION', optionIndex: wrongIdx });
    expect(state.phase).toBe('ANSWER_FEEDBACK');
    expect(state.lastAnswerCorrect).toBe(false);
    expect(state.players[0].wedges).toEqual([]);

    state = reducer(state, { type: 'NEXT_TURN' });
    expect(state.phase).toBe('WHEEL');
    expect(state.activePlayerIndex).toBe(1);

    // Adult player spins joker -> picks each of the 6 categories and answers correctly -> wins!
    for (const cat of TRIVIA_CATEGORIES) {
      state = reducer(state, { type: 'SPIN_WHEEL', forcedSlot: 'joker' });
      expect(state.phase).toBe('CHOOSE_CATEGORY');
      state = reducer(state, { type: 'PICK_CATEGORY', category: cat.id });
      expect(state.phase).toBe('QUESTION');
      expect(state.activeQuestion?.ageGroup).toBe('adult');
      expect(state.activeQuestion?.category).toBe(cat.id);

      state = reducer(state, {
        type: 'ANSWER_QUESTION',
        optionIndex: state.activeQuestion!.shuffledCorrectIndex,
      });
      expect(state.lastAnswerCorrect).toBe(true);
      expect(state.lastWonWedge).toBe(cat.id);
      state = reducer(state, { type: 'NEXT_TURN' });
    }

    expect(state.phase).toBe('VICTORY');
    expect(state.players[1].wedges).toHaveLength(6);
  });
});
