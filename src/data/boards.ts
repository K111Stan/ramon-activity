import type { BoardTheme } from '../types/game';

export interface BoardThemeMeta {
  id: BoardTheme;
  name: string;
  tag: string;
  description: string;
  goalSign: string;
  goalTo: string;
  goalAccusative: string;
  goalAt: string;
  frameBg: string;
  frameRing: string;
  startBorder: string;
  startText: string;
  tileStyle: 'footprint' | 'star' | 'crystal' | 'shell' | 'candy' | 'poke';
}

export const DEFAULT_BOARD_THEME: BoardTheme = 'meadow';

export const BOARD_THEMES: BoardThemeMeta[] = [
  {
    id: 'meadow',
    name: 'Wiesen-Badesee',
    tag: 'Klassik',
    description: 'Sonnige Wiese mit bunten Fußabdrücken',
    goalSign: 'BADESEE',
    goalTo: 'bis zum Badesee',
    goalAccusative: 'den Badesee',
    goalAt: 'am Badesee',
    frameBg: '#E9F6E5',
    frameRing: 'rgba(88, 185, 112, 0.22)',
    startBorder: '#58B970',
    startText: '#266A39',
    tileStyle: 'footprint',
  },
  {
    id: 'disney-castle',
    name: 'Märchenschloss',
    tag: 'Disney-Stil',
    description: 'Goldener Pfad mit Laternen & Sternen-Feldern',
    goalSign: 'MÄRCHENSCHLOSS',
    goalTo: 'bis zum Märchenschloss',
    goalAccusative: 'das Märchenschloss',
    goalAt: 'am Märchenschloss',
    frameBg: '#F3ECFA',
    frameRing: 'rgba(156, 98, 201, 0.24)',
    startBorder: '#9C62C9',
    startText: '#603087',
    tileStyle: 'star',
  },
  {
    id: 'frozen-palace',
    name: 'Eispalast',
    tag: 'Disney-Stil',
    description: 'Winterwelt mit bunten Eiskristall-Feldern',
    goalSign: 'EISPALAST',
    goalTo: 'bis zum Eispalast',
    goalAccusative: 'den Eispalast',
    goalAt: 'am Eispalast',
    frameBg: '#E5F5FC',
    frameRing: 'rgba(75, 166, 220, 0.25)',
    startBorder: '#4BA6DC',
    startText: '#1F638E',
    tileStyle: 'crystal',
  },
  {
    id: 'coral-reef',
    name: 'Korallenriff',
    tag: 'Disney-Stil',
    description: 'Unterwasserwelt mit Muschel-Feldern',
    goalSign: 'KORALLENRIFF',
    goalTo: 'bis zum Korallenriff',
    goalAccusative: 'das Korallenriff',
    goalAt: 'am Korallenriff',
    frameBg: '#DCF5F3',
    frameRing: 'rgba(47, 166, 144, 0.25)',
    startBorder: '#2FA690',
    startText: '#1B6A5C',
    tileStyle: 'shell',
  },
  {
    id: 'candy-land',
    name: 'Lebkuchenland',
    tag: 'Fantasie',
    description: 'Zuckerwelt mit Bonbon-Feldern & Lollis',
    goalSign: 'ZUCKERHAUS',
    goalTo: 'bis zum Zuckerhaus',
    goalAccusative: 'das Zuckerhaus',
    goalAt: 'am Zuckerhaus',
    frameBg: '#FDEEE8',
    frameRing: 'rgba(224, 96, 134, 0.24)',
    startBorder: '#E06086',
    startText: '#8D2A4A',
    tileStyle: 'candy',
  },
  {
    id: 'pokemon-valley',
    name: 'Pokémon-Tal',
    tag: 'Pokémon',
    description: 'Abenteuer-Route mit bunten Poké-Feldern',
    goalSign: 'POKÉ-ARENA',
    goalTo: 'bis zur Poké-Arena',
    goalAccusative: 'die Poké-Arena',
    goalAt: 'in der Poké-Arena',
    frameBg: '#E8F6E1',
    frameRing: 'rgba(67, 165, 138, 0.25)',
    startBorder: '#43A58A',
    startText: '#216854',
    tileStyle: 'poke',
  },
];

export const BOARD_THEME_MAP: Record<BoardTheme, BoardThemeMeta> = BOARD_THEMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<BoardTheme, BoardThemeMeta>,
);
