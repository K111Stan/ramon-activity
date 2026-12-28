export type BonusType = 'none' | 'DL' | 'TL' | 'DW';

export interface WordCell {
  r: number;
  c: number;
  letter: string;
  points: number;
  bonus: BonusType;
}

export interface GridCoord {
  r: number;
  c: number;
}

export interface ScoredWord {
  word: string;
  points: number;
  lengthBonus: number;
}

export const GRID_SIZE = 4;

export const LETTER_POINTS: Record<string, number> = {
  E: 1,
  N: 1,
  S: 1,
  R: 1,
  I: 1,
  T: 1,
  A: 1,
  D: 1,
  U: 1,
  H: 2,
  L: 2,
  G: 2,
  O: 2,
  M: 3,
  B: 3,
  W: 3,
  Z: 3,
  C: 4,
  F: 4,
  K: 4,
  P: 4,
  V: 6,
  Ä: 6,
  Ö: 8,
  Ü: 6,
};

const VOWELS = ['E', 'E', 'E', 'A', 'A', 'I', 'I', 'O', 'U', 'Ä', 'Ö', 'Ü'];
const VOWEL_SET = new Set(['A', 'E', 'I', 'O', 'U', 'Ä', 'Ö', 'Ü', 'Y']);

const CONSONANT_POOL = [
  'N', 'N', 'N', 'N',
  'S', 'S', 'S',
  'R', 'R', 'R',
  'T', 'T', 'T',
  'D', 'D', 'D',
  'H', 'H',
  'L', 'L', 'L',
  'G', 'G',
  'M', 'M',
  'B', 'B',
  'W', 'W',
  'Z', 'C', 'F', 'F', 'K', 'K', 'P', 'V',
];

export function hashSeed(seed: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Generates a deterministic 4×4 German letter grid with 2× DL, 1× TL, and 1× DW bonuses.
 */
export function generateWordGrid(roomCode: string, round: number): WordCell[][] {
  const rng = mulberry32(hashSeed(`${roomCode.toUpperCase().trim()}-wb-r${round}`));

  // Pick 6 vowels (at least 1 E, 1 A) and 10 consonants for playable German boards
  const letters: string[] = ['E', 'A'];
  const extraVowels = shuffle(VOWELS, rng).slice(0, 4);
  letters.push(...extraVowels);

  const consonants = shuffle(CONSONANT_POOL, rng).slice(0, GRID_SIZE * GRID_SIZE - letters.length);
  letters.push(...consonants);

  const shuffledLetters = shuffle(letters, rng);

  // Place bonus tiles on 4 distinct squares
  const indices = shuffle(
    Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => i),
    rng,
  );
  const bonusMap = new Map<number, BonusType>();
  bonusMap.set(indices[0], 'DL');
  bonusMap.set(indices[1], 'DL');
  bonusMap.set(indices[2], 'TL');
  bonusMap.set(indices[3], 'DW');

  const grid: WordCell[][] = [];
  for (let r = 0; r < GRID_SIZE; r += 1) {
    const row: WordCell[] = [];
    for (let c = 0; c < GRID_SIZE; c += 1) {
      const idx = r * GRID_SIZE + c;
      const letter = shuffledLetters[idx];
      row.push({
        r,
        c,
        letter,
        points: LETTER_POINTS[letter] ?? 1,
        bonus: bonusMap.get(idx) ?? 'none',
      });
    }
    grid.push(row);
  }
  return grid;
}

export function isAdjacent(a: GridCoord, b: GridCoord): boolean {
  if (a.r === b.r && a.c === b.c) return false;
  return Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1;
}

export function isValidPath(path: GridCoord[]): boolean {
  if (path.length < 2) return false;
  const seen = new Set<string>();
  for (let i = 0; i < path.length; i += 1) {
    const p = path[i];
    if (p.r < 0 || p.r >= GRID_SIZE || p.c < 0 || p.c >= GRID_SIZE) return false;
    const key = `${p.r},${p.c}`;
    if (seen.has(key)) return false;
    seen.add(key);
    if (i > 0 && !isAdjacent(path[i - 1], p)) return false;
  }
  return true;
}

export function pathToWord(grid: WordCell[][], path: GridCoord[]): string {
  return path.map((p) => grid[p.r]?.[p.c]?.letter ?? '').join('');
}

export function scoreWordPath(grid: WordCell[][], path: GridCoord[]): ScoredWord {
  let letterSum = 0;
  let wordMultiplier = 1;
  let word = '';

  for (const coord of path) {
    const cell = grid[coord.r]?.[coord.c];
    if (!cell) continue;
    word += cell.letter;
    let pts = cell.points;
    if (cell.bonus === 'DL') pts *= 2;
    else if (cell.bonus === 'TL') pts *= 3;
    else if (cell.bonus === 'DW') wordMultiplier *= 2;
    letterSum += pts;
  }

  const lengthBonus = word.length >= 6 ? 6 : word.length === 5 ? 3 : 0;
  return {
    word,
    points: letterSum * wordMultiplier + lengthBonus,
    lengthBonus,
  };
}

/**
 * Parses a newline-separated dictionary file into an uppercase Set.
 */
export function parseWordList(text: string): Set<string> {
  const dict = new Set<string>();
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const w = lines[i].trim().replace(/ß/g, 'SS').toUpperCase();
    if (w.length >= 2) dict.add(w);
  }
  return dict;
}

let cachedDictPromise: Promise<Set<string>> | null = null;

/**
 * Loads the bundled German dictionary from `./dict-de.txt` (cached across calls).
 */
export function loadGermanDictionary(): Promise<Set<string>> {
  if (!cachedDictPromise) {
    cachedDictPromise = fetch('./dict-de.txt')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => parseWordList(text))
      .catch((err) => {
        cachedDictPromise = null;
        throw err;
      });
  }
  return cachedDictPromise;
}

/**
 * Checks whether `rawWord` exists in the German dictionary (normalizing `ß` -> `SS`).
 */
export function isValidGermanWord(rawWord: string, dict: Set<string>): boolean {
  const word = rawWord.trim().replace(/ß/g, 'SS').toUpperCase();
  return word.length >= 2 && dict.has(word);
}

/**
 * Lightweight client-side plausibility check for German words (kept as helper).
 */
export function isPlausibleGermanWord(rawWord: string): boolean {
  const word = rawWord.trim().toUpperCase();
  if (word.length < 2) return false;
  if (!/^[A-ZÄÖÜß]+$/.test(word)) return false;

  let hasVowel = false;
  let consonantStreak = 0;
  let sameStreak = 1;

  for (let i = 0; i < word.length; i += 1) {
    const ch = word[i];
    if (i > 0) {
      if (ch === word[i - 1]) {
        sameStreak += 1;
        if (sameStreak >= 4) return false;
      } else {
        sameStreak = 1;
      }
    }

    if (VOWEL_SET.has(ch)) {
      hasVowel = true;
      consonantStreak = 0;
    } else {
      consonantStreak += 1;
      if (consonantStreak >= 5) return false;
    }
  }

  return hasVowel;
}
