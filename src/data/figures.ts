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

  // Minecraft (5)
  {
    id: 'mc-steve',
    name: 'Steve',
    category: 'minecraft',
    badgeBg: '#E1F2FC',
    accentHex: '#29B6F6',
    description: 'Klötzchen-Abenteurer im blauen Shirt',
  },
  {
    id: 'mc-alex',
    name: 'Alex',
    category: 'minecraft',
    badgeBg: '#E5F5E7',
    accentHex: '#66BB6A',
    description: 'Mutige Baumeisterin mit roten Haaren',
  },
  {
    id: 'mc-creeper',
    name: 'Creeper',
    category: 'minecraft',
    badgeBg: '#DFF5E3',
    accentHex: '#58B970',
    description: 'Grüner Pixel-Schleicher',
  },
  {
    id: 'mc-enderman',
    name: 'Enderman',
    category: 'minecraft',
    badgeBg: '#EFE5FA',
    accentHex: '#9C62C9',
    description: 'Geheimnisvoller Riese mit lila Augen',
  },
  {
    id: 'mc-pig',
    name: 'Pixel-Schwein',
    category: 'minecraft',
    badgeBg: '#FCE4EE',
    accentHex: '#EB68A0',
    description: 'Rosa Klötzchen-Schwein',
  },

  // Dinosaurier (5)
  {
    id: 'dino-trex',
    name: 'T-Rex',
    category: 'dinos',
    badgeBg: '#E1F5E6',
    accentHex: '#47A85C',
    description: 'Starker grüner Dino-König',
  },
  {
    id: 'dino-triceratops',
    name: 'Triceratops',
    category: 'dinos',
    badgeBg: '#FDECE0',
    accentHex: '#F28533',
    description: 'Mutiger Dreihorn-Dino',
  },
  {
    id: 'dino-brachio',
    name: 'Langhals',
    category: 'dinos',
    badgeBg: '#E1F0FC',
    accentHex: '#4EA3E3',
    description: 'Freundlicher Riesen-Dino',
  },
  {
    id: 'dino-stego',
    name: 'Stegosaurus',
    category: 'dinos',
    badgeBg: '#ECF7DF',
    accentHex: '#84C43D',
    description: 'Dino mit bunten Rückenplatten',
  },
  {
    id: 'dino-raptor',
    name: 'Raptor',
    category: 'dinos',
    badgeBg: '#FDE4E3',
    accentHex: '#EE5D5B',
    description: 'Flinker roter Renner-Dino',
  },

  // KPop Dämonen Hunter (5)
  {
    id: 'kpop-rumi',
    name: 'Rumi',
    category: 'kpop',
    badgeBg: '#F1E5FA',
    accentHex: '#9C62C9',
    description: 'K-Pop Star & Schwert-Heldin',
  },
  {
    id: 'kpop-mira',
    name: 'Mira',
    category: 'kpop',
    badgeBg: '#FCE4EF',
    accentHex: '#EB68A0',
    description: 'Coole Tänzerin mit pinkem Haar',
  },
  {
    id: 'kpop-zoey',
    name: 'Zoey',
    category: 'kpop',
    badgeBg: '#E1F0FC',
    accentHex: '#4EA3E3',
    description: 'Fröhlicher K-Pop Wirbelwind',
  },
  {
    id: 'kpop-jinu',
    name: 'Jinu',
    category: 'kpop',
    badgeBg: '#E8EAF6',
    accentHex: '#3F51B5',
    description: 'Geheimnisvoller Bühnen-Idol',
  },
  {
    id: 'kpop-derpy',
    name: 'Derpy',
    category: 'kpop',
    badgeBg: '#DCF5F5',
    accentHex: '#2AA8A8',
    description: 'Blauer Tiger-Begleiter',
  },

  // Hot Wheels Rennflitzer & Motorräder (5)
  {
    id: 'racer-flame',
    name: 'Flammen-Flitzer',
    category: 'racers',
    badgeBg: '#FDE4E3',
    accentHex: '#EE5D5B',
    description: 'Superschneller roter Sportwagen',
  },
  {
    id: 'racer-shark',
    name: 'Hai-Rennwagen',
    category: 'racers',
    badgeBg: '#E1F0FC',
    accentHex: '#4EA3E3',
    description: 'Blauer Stunt-Flitzer mit Flosse',
  },
  {
    id: 'racer-monster',
    name: 'Monster-Truck',
    category: 'racers',
    badgeBg: '#E1F5E6',
    accentHex: '#58B970',
    description: 'Wilder Truck mit Riesenreifen',
  },
  {
    id: 'moto-cross',
    name: 'Cross-Motorrad',
    category: 'racers',
    badgeBg: '#FDECE0',
    accentHex: '#F28533',
    description: 'Oranges Sprung-Motorrad',
  },
  {
    id: 'moto-neon',
    name: 'Neon-Superbike',
    category: 'racers',
    badgeBg: '#F1E5FA',
    accentHex: '#9C62C9',
    description: 'Lila-gelbes Rennmotorrad',
  },

  // Karls Erdbeerhof & Karls Bande (6)
  {
    id: 'karls-karlchen',
    name: 'Karlchen',
    category: 'karls',
    badgeBg: '#FDE4E3',
    accentHex: '#EE4B4B',
    description: 'Roter Erdbär mit blauer Latzhose',
  },
  {
    id: 'karls-karla',
    name: 'Karla',
    category: 'karls',
    badgeBg: '#FCE4EE',
    accentHex: '#EE4B4B',
    description: 'Clevere kleine Erdbeere',
  },
  {
    id: 'karls-poggy',
    name: 'Prof. Poggy',
    category: 'karls',
    badgeBg: '#E1F5E6',
    accentHex: '#58B970',
    description: 'Erdbeerfrosch mit runder Brille',
  },
  {
    id: 'karls-hummi',
    name: 'Hummi',
    category: 'karls',
    badgeBg: '#FEF4D4',
    accentHex: '#F7C948',
    description: 'Quirlige Erdbeer-Hummel',
  },
  {
    id: 'karls-raupi',
    name: 'Raupi',
    category: 'karls',
    badgeBg: '#FCE4EF',
    accentHex: '#EB68A0',
    description: 'Stylische Erdbeer-Raupe',
  },
  {
    id: 'karls-knolli',
    name: 'Knolli',
    category: 'karls',
    badgeBg: '#F5EAD8',
    accentHex: '#B57E43',
    description: 'Lockere Kartoffel aus Opa Karls Keller',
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
  'mc-steve',
  'dino-trex',
  'kpop-rumi',
  'racer-flame',
  'karls-karlchen',
  'pikachu',
];
