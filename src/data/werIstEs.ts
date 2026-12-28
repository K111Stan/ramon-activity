import { FIGURES, type FigureMeta } from './figures';
import type { FigureType } from '../types/game';

export type FigureTrait =
  | 'animal'
  | 'human'
  | 'dino'
  | 'pixel'
  | 'disney'
  | 'prince'
  | 'pokemon'
  | 'karls'
  | 'red'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'purple'
  | 'ears'
  | 'longHair'
  | 'hatOrCrown';

export const FIGURE_TRAITS: Record<FigureType, FigureTrait[]> = {
  // Tiere (5)
  elephant: ['animal', 'blue', 'ears'],
  lion: ['animal', 'yellow', 'ears'],
  bunny: ['animal', 'ears'],
  frog: ['animal', 'green'],
  cat: ['animal', 'yellow', 'ears'],

  // Pokémon (5)
  bisasam: ['animal', 'pokemon', 'green', 'ears'],
  glumanda: ['animal', 'pokemon', 'red'],
  schiggy: ['animal', 'pokemon', 'blue'],
  pikachu: ['animal', 'pokemon', 'yellow', 'ears'],
  evoli: ['animal', 'pokemon', 'yellow', 'ears'],

  // Disney (9)
  mickey: ['animal', 'disney', 'red', 'ears'],
  minnie: ['animal', 'disney', 'red', 'ears', 'hatOrCrown'],
  elsa: ['human', 'disney', 'blue', 'longHair', 'hatOrCrown'],
  olaf: ['disney', 'yellow'],
  rapunzel: ['human', 'disney', 'purple', 'yellow', 'longHair', 'hatOrCrown'],
  'mother-gothel': ['human', 'disney', 'red', 'longHair'],
  simba: ['animal', 'disney', 'yellow', 'ears'],
  stitch: ['animal', 'disney', 'blue', 'ears'],
  arielle: ['human', 'disney', 'red', 'green', 'longHair'],
  flynn: ['human', 'disney', 'prince', 'yellow'],
  eric: ['human', 'disney', 'prince', 'blue'],
  aladdin: ['human', 'disney', 'prince', 'purple', 'hatOrCrown'],
  kristoff: ['human', 'disney', 'prince', 'yellow'],
  charming: ['human', 'disney', 'prince', 'red', 'hatOrCrown'],
  belle: ['human', 'disney', 'yellow', 'longHair'],
  jasmin: ['human', 'disney', 'blue', 'longHair', 'hatOrCrown'],
  moana: ['human', 'disney', 'red', 'longHair'],
  donald: ['animal', 'disney', 'blue', 'hatOrCrown'],
  baymax: ['disney'],

  // Fantasie (3)
  unicorn: ['animal', 'purple', 'ears'],
  'gingerbread-man': ['yellow', 'hatOrCrown'],
  'gingerbread-woman': ['red', 'hatOrCrown'],

  // Minecraft (5)
  'mc-steve': ['human', 'blue', 'pixel'],
  'mc-alex': ['human', 'green', 'pixel', 'longHair'],
  'mc-creeper': ['green', 'pixel'],
  'mc-enderman': ['purple', 'pixel'],
  'mc-pig': ['animal', 'red', 'pixel', 'ears'],

  // Dinosaurier (5)
  'dino-trex': ['animal', 'dino', 'green'],
  'dino-triceratops': ['animal', 'dino', 'yellow'],
  'dino-brachio': ['animal', 'dino', 'blue'],
  'dino-stego': ['animal', 'dino', 'green'],
  'dino-raptor': ['animal', 'dino', 'red'],

  // KPop Dämonen Hunter (5)
  'kpop-rumi': ['human', 'purple', 'longHair'],
  'kpop-mira': ['human', 'red', 'longHair'],
  'kpop-zoey': ['human', 'blue', 'longHair'],
  'kpop-jinu': ['human', 'blue'],
  'kpop-derpy': ['animal', 'blue', 'ears'],

  // Hot Wheels (excluded from Wer ist es board, kept for type completeness)
  'racer-flame': ['red'],
  'racer-shark': ['blue'],
  'racer-monster': ['green'],
  'moto-cross': ['yellow'],
  'moto-neon': ['purple'],

  // Karls Erdbeerhof & Karls Bande (6)
  'karls-karlchen': ['animal', 'karls', 'red', 'ears'],
  'karls-karla': ['karls', 'red'],
  'karls-poggy': ['animal', 'karls', 'green'],
  'karls-hummi': ['animal', 'karls', 'yellow'],
  'karls-raupi': ['animal', 'karls', 'red'],
  'karls-knolli': ['karls', 'yellow'],
};

export interface YesNoQuestion {
  id: string;
  label: string;
  trait: FigureTrait;
  emoji: string;
}

export const WER_IST_ES_QUESTIONS: YesNoQuestion[] = [
  { id: 'q-animal', label: 'Ist es ein Tier?', trait: 'animal', emoji: '🐾' },
  { id: 'q-human', label: 'Ist es ein Mensch / Held?', trait: 'human', emoji: '🧑' },
  { id: 'q-disney', label: 'Ist es von Disney?', trait: 'disney', emoji: '🏰' },
  { id: 'q-prince', label: 'Ist es ein Prinz / Held?', trait: 'prince', emoji: '🤴' },
  { id: 'q-pokemon', label: 'Ist es ein Pokémon?', trait: 'pokemon', emoji: '⚡' },
  { id: 'q-karls', label: 'Ist es von Karls Bande?', trait: 'karls', emoji: '🍓' },
  { id: 'q-dino', label: 'Ist es ein Dinosaurier?', trait: 'dino', emoji: '🦖' },
  { id: 'q-pixel', label: 'Ist es aus Minecraft (eckig)?', trait: 'pixel', emoji: '🟩' },
  { id: 'q-ears', label: 'Hat es sichtbare Tierohren?', trait: 'ears', emoji: '👂' },
  { id: 'q-longhair', label: 'Hat es lange Haare?', trait: 'longHair', emoji: '💇‍♀️' },
  { id: 'q-hat', label: 'Trägt es Krone / Schleife / Fliege?', trait: 'hatOrCrown', emoji: '👑' },
  { id: 'q-red', label: 'Hat es viel Rot oder Pink?', trait: 'red', emoji: '🔴' },
  { id: 'q-blue', label: 'Hat es viel Blau?', trait: 'blue', emoji: '🔵' },
  { id: 'q-green', label: 'Ist es grün?', trait: 'green', emoji: '🟢' },
  { id: 'q-yellow', label: 'Hat es Gelb, Orange oder Braun?', trait: 'yellow', emoji: '🟡' },
  { id: 'q-purple', label: 'Hat es Lila?', trait: 'purple', emoji: '🟣' },
];

export function doesFigureHaveTrait(figure: FigureType, trait: FigureTrait): boolean {
  return FIGURE_TRAITS[figure]?.includes(trait) ?? false;
}

export function normalizeRoomCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8);
}

const CHECK_ICONS = ['🐻', '🦖', '⭐', '🍓', '🚀', '🦄', '⚡', '🐙', '👑', '🌈'];

export interface RoomCodeValidation {
  valid: boolean;
  normalized: string;
  error?: string;
  checkIcons: string;
}

export function validateRoomCode(raw: string): RoomCodeValidation {
  const cleaned = raw.trim().toUpperCase();
  if (/[^A-Z0-9-]/.test(cleaned)) {
    return {
      valid: false,
      normalized: normalizeRoomCode(raw),
      error: 'Nur Buchstaben (A–Z) und Zahlen (0–9) verwenden.',
      checkIcons: '',
    };
  }
  const normalized = normalizeRoomCode(raw);
  if (normalized.length < 4) {
    return {
      valid: false,
      normalized,
      error: 'Der Raumcode muss mindestens 4 Zeichen lang sein (z. B. BAER42).',
      checkIcons: '',
    };
  }
  const h = hashSeed(normalized);
  const icon1 = CHECK_ICONS[h % CHECK_ICONS.length];
  const icon2 = CHECK_ICONS[Math.floor(h / CHECK_ICONS.length) % CHECK_ICONS.length];
  return {
    valid: true,
    normalized,
    checkIcons: `${icon1}${icon2}`,
  };
}

const CODE_WORDS = ['BAER', 'DINO', 'MONO', 'STAR', 'KIKI', 'LUNA', 'ELSA', 'PIKA', 'FLITZ'];

export function generateRoomCode(rng: () => number = Math.random): string {
  const word = CODE_WORDS[Math.floor(rng() * CODE_WORDS.length)] ?? 'SPIEL';
  const num = 10 + Math.floor(rng() * 90);
  return `${word}${num}`;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWith<T>(arr: T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Deterministically picks 24 figures from all 48 figures based on the room code,
 * ensuring balanced variety across all 9 figure categories.
 */
export function buildBoardFromRoomCode(roomCode: string): FigureMeta[] {
  const code = normalizeRoomCode(roomCode) || 'BAER42';
  const rng = mulberry32(hashSeed(code));
  const allowedFigures = FIGURES.filter((fig) => fig.category !== 'racers');

  const byCat = new Map<string, FigureMeta[]>();
  for (const fig of allowedFigures) {
    const list = byCat.get(fig.category) ?? [];
    list.push(fig);
    byCat.set(fig.category, list);
  }

  const picked: FigureMeta[] = [];
  const used = new Set<FigureType>();

  // First pass: take up to 3 from every character category for rich diversity
  for (const list of byCat.values()) {
    const shuffled = shuffleWith(list, rng);
    const limit = list[0]?.category === 'disney' ? 6 : 3;
    for (const item of shuffled.slice(0, limit)) {
      if (picked.length < 24 && !used.has(item.id)) {
        picked.push(item);
        used.add(item.id);
      }
    }
  }

  // Fill remaining slots if needed
  if (picked.length < 24) {
    const rest = shuffleWith(
      allowedFigures.filter((f) => !used.has(f.id)),
      rng,
    );
    for (const item of rest) {
      if (picked.length >= 24) break;
      picked.push(item);
      used.add(item.id);
    }
  }

  return shuffleWith(picked, rng);
}
