export interface WimmelTheme {
  name: string;
  emojis: string[];
}

export const WIMMEL_THEMES: WimmelTheme[] = [
  {
    name: 'Tiere',
    emojis: [
      '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮',
      '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆', '🦉', '🦇', '🐺', '🐗',
      '🐴', '🦄', '🐝', '🦋', '🐌', '🐞', '🐢', '🐍', '🐙', '🐬', '🐳', '🦀',
    ],
  },
  {
    name: 'Essen & Süßes',
    emojis: [
      '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍒', '🍑', '🍍', '🥝',
      '🍅', '🥕', '🌽', '🥦', '🍄', '🥜', '🍞', '🥐', '🥨', '🧀', '🥚', '🥞',
      '🍕', '🍔', '🍟', '🌭', '🍿', '🍩', '🍪', '🎂', '🍦', '🍭', '🍫', '🧁',
    ],
  },
  {
    name: 'Natur & Weltall',
    emojis: [
      '🌲', '🌳', '🌴', '🌵', '🌷', '🌸', '🌹', '🌻', ' daisy'.trim(), '🍀', '🍁', '🍂',
      '☀️', '🌙', '⭐', '🌟', '⚡', '🔥', '💧', '❄️', '🌈', '☁️', '⛄', '🌊',
      '🌍', '🪐', '☄️', '🚀', '🛸', '🛰️', '⛰️', '🌋', '🏝️', '🐚', '💎', '🔭',
    ],
  },
  {
    name: 'Alltag & Abenteuer',
    emojis: [
      '⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🎲', '🎯', '🎮', '🎸', '🎹', '🥁',
      '🎺', '🎻', '🎨', '📚', '✏️', '✂️', '🔑', '🔒', '💡', '⏰', '☎️', '📷',
      '🎒', '👑', '🎩', '🕶️', ' umbrella'.trim(), '🎁', '🎈', '🎉', '🏆', '🧭', '💎', '🔔',
    ],
  },
];

// Replace accidental word strings with proper emojis cleanly
WIMMEL_THEMES[2].emojis[8] = '🌼';
WIMMEL_THEMES[3].emojis[28] = '☂️';
WIMMEL_THEMES[3].emojis[34] = '🧲';

export interface EstimateQuestion {
  id: string;
  question: string;
  answer: number;
  unit: string;
  min: number;
  max: number;
  step: number;
}

export const ESTIMATE_QUESTIONS: EstimateQuestion[] = [
  { id: 'est-1', question: 'Wie hoch ist der Eiffelturm (mit Antenne)?', answer: 330, unit: 'm', min: 100, max: 600, step: 5 },
  { id: 'est-2', question: 'Wie lang ist der Rhein insgesamt?', answer: 1233, unit: 'km', min: 300, max: 2500, step: 10 },
  { id: 'est-3', question: 'Wie viele Knochen hat ein erwachsener Mensch?', answer: 206, unit: 'Knochen', min: 80, max: 400, step: 2 },
  { id: 'est-4', question: 'Wie viele Tage hat ein Schaltjahr?', answer: 366, unit: 'Tage', min: 340, max: 390, step: 1 },
  { id: 'est-5', question: 'Wie hoch ist die Zugspitze?', answer: 2962, unit: 'm', min: 1200, max: 4800, step: 20 },
  { id: 'est-6', question: 'Wie viele Tasten hat ein klassisches Klavier?', answer: 88, unit: 'Tasten', min: 40, max: 130, step: 1 },
  { id: 'est-7', question: 'In welchem Jahr fiel die Berliner Mauer?', answer: 1989, unit: '', min: 1960, max: 2010, step: 1 },
  { id: 'est-8', question: 'Wie viele Sekunden hat eine Stunde?', answer: 3600, unit: 'Sek.', min: 600, max: 6000, step: 60 },
  { id: 'est-9', question: 'Wie lang ist eine Marathon-Strecke?', answer: 42, unit: 'km', min: 10, max: 80, step: 1 },
  { id: 'est-10', question: 'Wie hoch ist der Mount Everest?', answer: 8849, unit: 'm', min: 4000, max: 12000, step: 50 },
  { id: 'est-11', question: 'Wie viele Länder gehören zur EU?', answer: 27, unit: 'Länder', min: 10, max: 50, step: 1 },
  { id: 'est-12', question: 'Wie viele Zähne hat ein Erwachsener (mit Weisheitszähnen)?', answer: 32, unit: 'Zähne', min: 16, max: 48, step: 1 },
  { id: 'est-13', question: 'Wie viele Karten hat ein Standard-Skatblatt?', answer: 32, unit: 'Karten', min: 16, max: 60, step: 1 },
  { id: 'est-14', question: 'Wie viele Grad beträgt ein Vollkreis?', answer: 360, unit: '°', min: 90, max: 540, step: 10 },
  { id: 'est-15', question: 'Wie viele Minuten hat ein halber Tag (12 Stunden)?', answer: 720, unit: 'Min.', min: 200, max: 1200, step: 10 },
  { id: 'est-16', question: 'Wie viele Wochen hat ein normales Jahr?', answer: 52, unit: 'Wochen', min: 30, max: 75, step: 1 },
  { id: 'est-17', question: 'Wie viele Felder hat ein Schachbrett?', answer: 64, unit: 'Felder', min: 32, max: 100, step: 2 },
  { id: 'est-18', question: 'Wie viele Bundesländer hat Deutschland?', answer: 16, unit: 'Länder', min: 8, max: 28, step: 1 },
];

export interface AnagramEntry {
  word: string;
  emoji: string;
}

export const ANAGRAM_WORDS: AnagramEntry[] = [
  { word: 'ELEFANT', emoji: '🐘' },
  { word: 'RAKETE', emoji: '🚀' },
  { word: 'DELFIN', emoji: '🐬' },
  { word: 'GITARRE', emoji: '🎸' },
  { word: 'PYRAMIDE', emoji: '🔺' },
  { word: 'SCHULE', emoji: '🏫' },
  { word: 'KROKODIL', emoji: '🐊' },
  { word: 'DRACHE', emoji: '🐉' },
  { word: 'SONNE', emoji: '☀️' },
  { word: 'APFEL', emoji: '🍎' },
  { word: 'PLANET', emoji: '🪐' },
  { word: 'TIGER', emoji: '🐯' },
  { word: 'KATZE', emoji: '🐱' },
  { word: 'BANANE', emoji: '🍌' },
  { word: 'GIRAFFE', emoji: '🦒' },
  { word: 'FUSSBALL', emoji: '⚽' },
  { word: 'SCHLOSS', emoji: '🏰' },
  { word: 'STERN', emoji: '⭐' },
  { word: 'PINSEL', emoji: '🖌️' },
  { word: 'BLUME', emoji: '🌸' },
  { word: 'WOLKE', emoji: '☁️' },
  { word: 'ROBOTER', emoji: '🤖' },
  { word: 'PINGUIN', emoji: '🐧' },
  { word: 'KAROTTE', emoji: '🥕' },
];

export interface StroopColor {
  label: string;
  hex: string;
}

export const STROOP_COLORS: StroopColor[] = [
  { label: 'ROT', hex: '#ee5d5b' },
  { label: 'BLAU', hex: '#4ea3e3' },
  { label: 'GRÜN', hex: '#58b970' },
  { label: 'GELB', hex: '#e6a800' },
];
