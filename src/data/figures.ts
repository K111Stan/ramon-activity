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

  // Pokémon
  {
    id: 'bisasam',
    name: 'Bisasam',
    category: 'pokemon',
    badgeBg: '#E1F5EE',
    accentHex: '#43A58A',
    description: 'Pflanzen-Starter mit Rückenknospe',
  },
  {
    id: 'glumanda',
    name: 'Glumanda',
    category: 'pokemon',
    badgeBg: '#FDECE1',
    accentHex: '#EF7C3A',
    description: 'Feuer-Starter mit Schwanzflamme',
  },
  {
    id: 'schiggy',
    name: 'Schiggy',
    category: 'pokemon',
    badgeBg: '#E2F2FB',
    accentHex: '#4BA4D6',
    description: 'Wasser-Starter mit Schildkrötenpanzer',
  },
  {
    id: 'pikachu',
    name: 'Pikachu',
    category: 'pokemon',
    badgeBg: '#FEF7D1',
    accentHex: '#F0C024',
    description: 'Elektro-Starter mit Blitz-Schwanz',
  },
  {
    id: 'evoli',
    name: 'Evoli',
    category: 'pokemon',
    badgeBg: '#F6ECE1',
    accentHex: '#B6804D',
    description: 'Flauschiger Fuchs mit Halskrause',
  },

  // Disney-Figuren
  {
    id: 'mickey',
    name: 'Micky Maus',
    category: 'disney',
    badgeBg: '#FDE8E8',
    accentHex: '#D93B3B',
    description: 'Fröhliche Maus mit großen Ohren',
  },
  {
    id: 'minnie',
    name: 'Minnie Maus',
    category: 'disney',
    badgeBg: '#FCE5EE',
    accentHex: '#E04D82',
    description: 'Maus mit rosa Punkten & Schleife',
  },
  {
    id: 'elsa',
    name: 'Elsa',
    category: 'disney',
    badgeBg: '#E3F4FD',
    accentHex: '#4BA6DC',
    description: 'Eiskönigin mit Glitzer-Umhang',
  },
  {
    id: 'olaf',
    name: 'Olaf',
    category: 'disney',
    badgeBg: '#EEF7FD',
    accentHex: '#5FA8D3',
    description: 'Lustiger Schneemann mit Möhre',
  },
  {
    id: 'rapunzel',
    name: 'Rapunzel',
    category: 'disney',
    badgeBg: '#F2E7FC',
    accentHex: '#9C62C9',
    description: 'Prinzessin mit langem Blumenhaar',
  },
  {
    id: 'mother-gothel',
    name: 'Mutter Gothel',
    category: 'disney',
    badgeBg: '#F3DFEA',
    accentHex: '#8E2849',
    description: 'Märchendame mit Locken & Umhang',
  },
  {
    id: 'simba',
    name: 'Simba',
    category: 'disney',
    badgeBg: '#FEF1D2',
    accentHex: '#E5972A',
    description: 'Kleiner mutiger Löwenprinz',
  },
  {
    id: 'stitch',
    name: 'Stitch',
    category: 'disney',
    badgeBg: '#E1ECFD',
    accentHex: '#3B78C9',
    description: 'Frecher blauer Wackelohren-Freund',
  },
  {
    id: 'arielle',
    name: 'Arielle',
    category: 'disney',
    badgeBg: '#DFF5F0',
    accentHex: '#2FA690',
    description: 'Meerjungfrau mit glitzernder Flosse',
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
