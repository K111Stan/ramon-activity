import { describe, expect, it } from 'vitest';
import type { ElephantToken, GameCard, RoundResultInfo } from '../types/game';
import { buildEyesClosedSpeech, buildRoundResultSpeech, formatWordForSpeech } from './resultSpeech';

const sampleCard: GameCard = {
  id: 'zaehne-putzen',
  word: 'ZÄHNE PUTZEN',
  category: 'actions',
  color: 'red',
  imagePath: './cards/zaehne-putzen.webp',
};

const turtleCard: GameCard = {
  id: 'schildkroete',
  word: 'SCHILDKRÖTE',
  category: 'animals',
  color: 'yellow',
  imagePath: './cards/schildkroete.svg',
};

function makeResult(overrides: Partial<RoundResultInfo> = {}): RoundResultInfo {
  return {
    guessed: true,
    card: sampleCard,
    activity: 'mime',
    actorPlayerId: 'p1',
    movedTokenIds: ['team-1'],
    previousPositions: { 'team-1': 0 },
    newPositions: { 'team-1': 3 },
    ...overrides,
  };
}

describe('formatWordForSpeech', () => {
  it('lowercases German uppercase words including umlauts', () => {
    expect(formatWordForSpeech('ZÄHNE PUTZEN')).toBe('zähne putzen');
    expect(formatWordForSpeech('SCHILDKRÖTE')).toBe('schildkröte');
  });
});

describe('buildRoundResultSpeech', () => {
  it('announces singular step count in teams mode', () => {
    const tokens: ElephantToken[] = [
      { id: 'team-1', label: 'Team 1', color: 'blue', figure: 'elephant', position: 1, memberIds: ['p1'] },
    ];
    const result = makeResult({
      card: turtleCard,
      previousPositions: { 'team-1': 0 },
      newPositions: { 'team-1': 1 },
    });

    expect(buildRoundResultSpeech(result, tokens, 18)).toBe(
      'Juhu! Erraten! Es war schildkröte. Team 1 darf 1 Feld vorrücken.',
    );
  });

  it('announces plural step count in teams mode', () => {
    const tokens: ElephantToken[] = [
      { id: 'team-1', label: 'Team 1', color: 'blue', figure: 'elephant', position: 3, memberIds: ['p1'] },
    ];
    const result = makeResult();

    expect(buildRoundResultSpeech(result, tokens, 18)).toBe(
      'Juhu! Erraten! Es war zähne putzen. Team 1 darf 3 Felder vorrücken.',
    );
  });

  it('announces both explainer and guesser moves in individual mode', () => {
    const tokens: ElephantToken[] = [
      { id: 'p1', label: 'Lina', color: 'blue', figure: 'mother-gothel', position: 4, memberIds: ['p1'] },
      { id: 'p2', label: 'Ramon', color: 'coral', figure: 'unicorn', position: 1, memberIds: ['p2'] },
    ];
    const result = makeResult({
      guesserPlayerId: 'p2',
      movedTokenIds: ['p1', 'p2'],
      previousPositions: { p1: 0, p2: 0 },
      newPositions: { p1: 4, p2: 1 },
    });

    expect(buildRoundResultSpeech(result, tokens, 18)).toBe(
      'Juhu! Erraten! Es war zähne putzen. Lina darf 4 Felder vorrücken. Und Ramon darf 1 Feld vorrücken.',
    );
  });

  it('announces when a figure reaches the Badesee', () => {
    const tokens: ElephantToken[] = [
      { id: 'coop', label: 'Unser Elefant', color: 'blue', figure: 'elephant', position: 13, memberIds: ['p1', 'p2'] },
    ];
    const result = makeResult({
      movedTokenIds: ['coop'],
      previousPositions: { coop: 10 },
      newPositions: { coop: 13 },
    });

    expect(buildRoundResultSpeech(result, tokens, 14)).toBe(
      'Juhu! Erraten! Es war zähne putzen. Unser Elefant darf 3 Felder vorrücken und erreicht den Badesee!',
    );
  });

  it('announces when already at the Badesee with zero steps', () => {
    const tokens: ElephantToken[] = [
      { id: 'p1', label: 'Mia', color: 'sun', figure: 'gingerbread-woman', position: 13, memberIds: ['p1'] },
    ];
    const result = makeResult({
      movedTokenIds: ['p1'],
      previousPositions: { p1: 13 },
      newPositions: { p1: 13 },
    });

    expect(buildRoundResultSpeech(result, tokens, 14)).toBe(
      'Juhu! Erraten! Es war zähne putzen. Mia ist schon am Badesee!',
    );
  });

  it('announces encouraging message when not guessed', () => {
    const tokens: ElephantToken[] = [
      { id: 'team-1', label: 'Team 1', color: 'blue', figure: 'elephant', position: 2, memberIds: ['p1'] },
    ];
    const result = makeResult({
      guessed: false,
      movedTokenIds: [],
      previousPositions: { 'team-1': 2 },
      newPositions: { 'team-1': 2 },
    });

    expect(buildRoundResultSpeech(result, tokens, 18)).toBe(
      'Schade, diesmal nicht erraten. Es war zähne putzen. Niemand rückt vor – beim nächsten Mal klappt es!',
    );
  });

  it('falls back gracefully when guessed without moved tokens', () => {
    const result = makeResult({ movedTokenIds: [] });

    expect(buildRoundResultSpeech(result, [], 18)).toBe(
      'Juhu! Erraten! Es war zähne putzen.',
    );
  });

  it('announces reaching das Märchenschloss for disney-castle theme', () => {
    const tokens: ElephantToken[] = [
      { id: 'p1', label: 'Elsa', color: 'blue', figure: 'elsa', position: 13, memberIds: ['p1'] },
    ];
    const result = makeResult({
      movedTokenIds: ['p1'],
      previousPositions: { p1: 11 },
      newPositions: { p1: 13 },
    });

    expect(buildRoundResultSpeech(result, tokens, 14, 'disney-castle')).toBe(
      'Juhu! Erraten! Es war zähne putzen. Elsa darf 2 Felder vorrücken und erreicht das Märchenschloss!',
    );
  });

  it('announces reaching die Poké-Arena for pokemon-valley theme', () => {
    const tokens: ElephantToken[] = [
      { id: 'p1', label: 'Ash', color: 'sun', figure: 'pikachu', position: 13, memberIds: ['p1'] },
    ];
    const result = makeResult({
      movedTokenIds: ['p1'],
      previousPositions: { p1: 12 },
      newPositions: { p1: 13 },
    });

    expect(buildRoundResultSpeech(result, tokens, 14, 'pokemon-valley')).toBe(
      'Juhu! Erraten! Es war zähne putzen. Ash darf 1 Feld vorrücken und erreicht die Poké-Arena!',
    );
  });

  it('announces already being am Eispalast with zero steps for frozen-palace theme', () => {
    const tokens: ElephantToken[] = [
      { id: 'p1', label: 'Olaf', color: 'blue', figure: 'olaf', position: 13, memberIds: ['p1'] },
    ];
    const result = makeResult({
      movedTokenIds: ['p1'],
      previousPositions: { p1: 13 },
      newPositions: { p1: 13 },
    });

    expect(buildRoundResultSpeech(result, tokens, 14, 'frozen-palace')).toBe(
      'Juhu! Erraten! Es war zähne putzen. Olaf ist schon am Eispalast!',
    );
  });
});

describe('buildEyesClosedSpeech', () => {
  it('states who is up and reads out all other players who must not look', () => {
    expect(buildEyesClosedSpeech('Lina', ['Ramon', 'Mia', 'Ben'])).toBe(
      'Lina ist an der Reihe und darf schauen! Bitte nicht hinschauen: Ramon, Mia und Ben – haltet euch die Augen zu!',
    );
    expect(buildEyesClosedSpeech('Lina', ['Ramon'])).toBe(
      'Lina ist an der Reihe und darf schauen! Ramon, bitte nicht hinschauen und die Augen zuhalten!',
    );
  });
});
