import type { FigureCategory, FigureType } from '../types/game';

export interface FigureMeta {
  id: FigureType;
  name: string;
  category: FigureCategory;
  badgeBg: string;
  accentHex: string;
  description: string;
}

export const FIGURES: FigureMeta[] = [
  // Tiere
  {
    id: 'elephant',
    name: 'Elefant',
    category: 'animals',
    badgeBg: '#E1F0FC',
    accentHex: '#4EA3E3',
    description: 'Fröhlicher Wackelohren-Elefant',
  },
  {
    id: 'lion',
    name: 'Löwe',
    category: 'animals',
    badgeBg: '#FEF1D2',
    accentHex: '#E89D24',
    description: 'Mutiger kleiner Löwe mit Mähne',
  },
  {
    id: 'bunny',
    name: 'Hase',
    category: 'animals',
    badgeBg: '#FBE8EE',
    accentHex: '#E68BA7',
    description: 'Flinker Hoppelhase mit Wackelohren',
  },
  {
    id: 'frog',
    name: 'Frosch',
    category: 'animals',
    badgeBg: '#E0F5E5',
    accentHex: '#4CB364',
    description: 'Lustiger Hüpffrosch am Badesee',
  },
  {
    id: 'cat',
    name: 'Katze',
    category: 'animals',
    badgeBg: '#FDEBD7',
    accentHex: '#E6853C',
    description: 'Schlaue Mieze mit Glöckchen',
  },

  // Märchen & Fantasie
  {
    id: 'unicorn',
    name: 'Einhorn',
    category: 'fantasy',
    badgeBg: '#F4E8FD',
    accentHex: '#B677E0',
    description: 'Zauberhaftes Einhorn mit Regenbogen',
  },
  {
    id: 'gingerbread-man',
    name: 'Lebkuchenmann',
    category: 'fantasy',
    badgeBg: '#F7E7D5',
    accentHex: '#B8723E',
    description: 'Süßer Keksfreund mit Zuckerguss',
  },
  {
    id: 'gingerbread-woman',
    name: 'Lebkuchenfrau',
    category: 'fantasy',
    badgeBg: '#FCE5EE',
    accentHex: '#D86395',
    description: 'Fröhliche Keksdame mit Schleife',
  },
  {
    id: 'mother-gothel',
    name: 'Mutter Gothel',
    category: 'fantasy',
    badgeBg: '#F3DFEA',
    accentHex: '#8E2849',
    description: 'Märchendame mit Locken & Umhang',
  },
];

export const FIGURE_META_MAP: Record<FigureType, FigureMeta> = FIGURES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<FigureType, FigureMeta>,
);

export const DEFAULT_INDIVIDUAL_FIGURES: FigureType[] = [
  'elephant',
  'unicorn',
  'gingerbread-man',
  'lion',
];
