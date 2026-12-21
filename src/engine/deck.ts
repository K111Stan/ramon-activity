import { CARDS } from '../data/cards';
import type { GameCard } from '../types/game';

/**
 * Returns a new array shuffled using Fisher-Yates without mutating the input.
 */
export function shuffleCards<T>(items: T[], rng: () => number = Math.random): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const rawIndex = Math.floor(rng() * (i + 1));
    const j = Math.min(i, Math.max(0, rawIndex));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

/**
 * Draws the top card from `drawPile`. If `drawPile` is empty, reshuffles
 * `discardPile` (or `allCards` if `discardPile` is also empty).
 */
export function drawNextCard(
  drawPile: GameCard[],
  discardPile: GameCard[],
  allCards: GameCard[],
  rng: () => number = Math.random,
): { card: GameCard; drawPile: GameCard[]; discardPile: GameCard[] } {
  if (drawPile.length > 0) {
    const [card, ...rest] = drawPile;
    return {
      card,
      drawPile: rest,
      discardPile: [...discardPile],
    };
  }

  if (discardPile.length > 0) {
    const reshuffled = shuffleCards(discardPile, rng);
    const [card, ...rest] = reshuffled;
    return {
      card,
      drawPile: rest,
      discardPile: [],
    };
  }

  const fallbackPool = allCards.length > 0 ? allCards : CARDS;
  const reshuffled = shuffleCards(fallbackPool, rng);
  const [card, ...rest] = reshuffled;
  return {
    card,
    drawPile: rest,
    discardPile: [],
  };
}
