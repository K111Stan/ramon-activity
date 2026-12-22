import { BOARD_THEME_MAP } from '../data/boards';
import type { BoardTheme, ElephantToken, RoundResultInfo } from '../types/game';

/**
 * Lowercase uppercase card words using German locale rules so TTS voices
 * pronounce words naturally instead of spelling out capital letters.
 */
export function formatWordForSpeech(word: string): string {
  return word.toLocaleLowerCase('de-DE');
}

/**
 * Build a friendly, clear German voice announcement for the revealed round result,
 * including the card word and exactly who gets to move how many spaces.
 */
export function buildRoundResultSpeech(
  roundResult: RoundResultInfo,
  tokens: ElephantToken[],
  boardLength: number,
  boardTheme: BoardTheme = 'meadow',
): string {
  const word = formatWordForSpeech(roundResult.card.word);

  if (!roundResult.guessed) {
    return `Schade, diesmal nicht erraten. Es war ${word}. Niemand rückt vor – beim nächsten Mal klappt es!`;
  }

  const theme = BOARD_THEME_MAP[boardTheme];
  const lakeIndex = boardLength - 1;
  const moveSentences: string[] = [];

  for (const id of roundResult.movedTokenIds) {
    const token = tokens.find((t) => t.id === id);
    if (!token) continue;

    const prevPos = roundResult.previousPositions[token.id] ?? token.position;
    const newPos = roundResult.newPositions[token.id] ?? token.position;
    const steps = Math.max(0, newPos - prevPos);
    const reachedLake = newPos >= lakeIndex;
    const stepsLabel = steps === 1 ? '1 Feld' : `${steps} Felder`;
    const prefix = moveSentences.length === 0 ? '' : 'Und ';

    if (steps > 0 && reachedLake) {
      moveSentences.push(
        `${prefix}${token.label} darf ${stepsLabel} vorrücken und erreicht ${theme.goalAccusative}!`,
      );
    } else if (steps > 0) {
      moveSentences.push(`${prefix}${token.label} darf ${stepsLabel} vorrücken.`);
    } else if (reachedLake) {
      moveSentences.push(`${prefix}${token.label} ist schon ${theme.goalAt}!`);
    }
  }

  if (moveSentences.length === 0) {
    return `Juhu! Erraten! Es war ${word}.`;
  }

  return `Juhu! Erraten! Es war ${word}. ${moveSentences.join(' ')}`;
}
