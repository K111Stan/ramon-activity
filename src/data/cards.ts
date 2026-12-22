import type { CardCategory, ElephantColor, GameCard, TileColor } from '../types/game';

export const TILE_COLOR_META: Record<
  TileColor,
  { name: string; label: string; hex: string; darkHex: string; lightHex: string }
> = {
  red: {
    name: 'Rot',
    label: 'rotes',
    hex: '#EE5D5B',
    darkHex: '#C93F3D',
    lightHex: '#FDE4E3',
  },
  yellow: {
    name: 'Gelb',
    label: 'gelbes',
    hex: '#F7C948',
    darkHex: '#CC9A18',
    lightHex: '#FEF4D4',
  },
  green: {
    name: 'Grün',
    label: 'grünes',
    hex: '#58B970',
    darkHex: '#3A8F50',
    lightHex: '#E1F5E6',
  },
  blue: {
    name: 'Blau',
    label: 'blaues',
    hex: '#4EA3E3',
    darkHex: '#2E7CB8',
    lightHex: '#DFEFFB',
  },
};

export const ELEPHANT_COLOR_META: Record<
  ElephantColor,
  { name: string; hex: string; darkHex: string; earHex: string; lightHex: string }
> = {
  blue: {
    name: 'Blau',
    hex: '#4EA3E3',
    darkHex: '#2A76B0',
    earHex: '#84C4F1',
    lightHex: '#E1F0FC',
  },
  coral: {
    name: 'Koralle',
    hex: '#F06A68',
    darkHex: '#C44543',
    earHex: '#F79F9D',
    lightHex: '#FDE7E6',
  },
  sun: {
    name: 'Sonne',
    hex: '#F5BD33',
    darkHex: '#C58E0D',
    earHex: '#FAD675',
    lightHex: '#FEF4D6',
  },
  mint: {
    name: 'Mint',
    hex: '#47B881',
    darkHex: '#2B8A5C',
    earHex: '#82D5AC',
    lightHex: '#DEF6EB',
  },
};

export const CATEGORY_LABELS: Record<CardCategory, string> = {
  animals: 'Tiere',
  actions: 'Tätigkeiten',
  objects: 'Sachen & Fahrzeuge',
  'food-nature': 'Essen & Natur',
};

export const CARDS: GameCard[] = [
  // Animals (12)
  { id: 'hund', word: 'HUND', category: 'animals', color: 'red', imagePath: './cards/hund.webp' },
  { id: 'katze', word: 'KATZE', category: 'animals', color: 'yellow', imagePath: './cards/katze.svg' },
  { id: 'elefant', word: 'ELEFANT', category: 'animals', color: 'green', imagePath: './cards/elefant.webp' },
  { id: 'frosch', word: 'FROSCH', category: 'animals', color: 'blue', imagePath: './cards/frosch.svg' },
  { id: 'schmetterling', word: 'SCHMETTERLING', category: 'animals', color: 'red', imagePath: './cards/schmetterling.svg' },
  { id: 'loewe', word: 'LÖWE', category: 'animals', color: 'yellow', imagePath: './cards/loewe.svg' },
  { id: 'pinguin', word: 'PINGUIN', category: 'animals', color: 'green', imagePath: './cards/pinguin.svg' },
  { id: 'affe', word: 'AFFE', category: 'animals', color: 'blue', imagePath: './cards/affe.svg' },
  { id: 'hase', word: 'HASE', category: 'animals', color: 'red', imagePath: './cards/hase.svg' },
  { id: 'schildkroete', word: 'SCHILDKRÖTE', category: 'animals', color: 'yellow', imagePath: './cards/schildkroete.svg' },
  { id: 'fisch', word: 'FISCH', category: 'animals', color: 'green', imagePath: './cards/fisch.svg' },
  { id: 'biene', word: 'BIENE', category: 'animals', color: 'blue', imagePath: './cards/biene.svg' },

  // Actions (12)
  { id: 'zaehne-putzen', word: 'ZÄHNE PUTZEN', category: 'actions', color: 'red', imagePath: './cards/zaehne-putzen.webp' },
  { id: 'schlafen', word: 'SCHLAFEN', category: 'actions', color: 'yellow', imagePath: './cards/schlafen.webp' },
  { id: 'schwimmen', word: 'SCHWIMMEN', category: 'actions', color: 'green', imagePath: './cards/schwimmen.svg' },
  { id: 'tanzen', word: 'TANZEN', category: 'actions', color: 'blue', imagePath: './cards/tanzen.svg' },
  { id: 'fahrrad-fahren', word: 'FAHRRAD FAHREN', category: 'actions', color: 'red', imagePath: './cards/fahrrad-fahren.svg' },
  { id: 'kochen', word: 'KOCHEN', category: 'actions', color: 'yellow', imagePath: './cards/kochen.svg' },
  { id: 'schaukeln', word: 'SCHAUKELN', category: 'actions', color: 'green', imagePath: './cards/schaukeln.svg' },
  { id: 'malen', word: 'MALEN', category: 'actions', color: 'blue', imagePath: './cards/malen.svg' },
  { id: 'singen', word: 'SINGEN', category: 'actions', color: 'red', imagePath: './cards/singen.svg' },
  { id: 'ball-spielen', word: 'BALL SPIELEN', category: 'actions', color: 'yellow', imagePath: './cards/ball-spielen.svg' },
  { id: 'rutschen', word: 'RUTSCHEN', category: 'actions', color: 'green', imagePath: './cards/rutschen.svg' },
  { id: 'duschen', word: 'DUSCHEN', category: 'actions', color: 'blue', imagePath: './cards/duschen.svg' },

  // Objects & Vehicles (12)
  { id: 'ball', word: 'BALL', category: 'objects', color: 'red', imagePath: './cards/ball.webp' },
  { id: 'teddybaer', word: 'TEDDYBÄR', category: 'objects', color: 'yellow', imagePath: './cards/teddybaer.webp' },
  { id: 'regenschirm', word: 'REGENSCHIRM', category: 'objects', color: 'green', imagePath: './cards/regenschirm.svg' },
  { id: 'krone', word: 'KRONE', category: 'objects', color: 'blue', imagePath: './cards/krone.svg' },
  { id: 'buch', word: 'BUCH', category: 'objects', color: 'red', imagePath: './cards/buch.svg' },
  { id: 'gitarre', word: 'GITARRE', category: 'objects', color: 'yellow', imagePath: './cards/gitarre.svg' },
  { id: 'luftballon', word: 'LUFTBALLON', category: 'objects', color: 'green', imagePath: './cards/luftballon.svg' },
  { id: 'zug', word: 'ZUG', category: 'objects', color: 'blue', imagePath: './cards/zug.svg' },
  { id: 'auto', word: 'AUTO', category: 'objects', color: 'red', imagePath: './cards/auto.svg' },
  { id: 'flugzeug', word: 'FLUGZEUG', category: 'objects', color: 'yellow', imagePath: './cards/flugzeug.svg' },
  { id: 'schiff', word: 'SCHIFF', category: 'objects', color: 'green', imagePath: './cards/schiff.svg' },
  { id: 'rakete', word: 'RAKETE', category: 'objects', color: 'blue', imagePath: './cards/rakete.svg' },

  // Food & Nature (12)
  { id: 'apfel', word: 'APFEL', category: 'food-nature', color: 'red', imagePath: './cards/apfel.webp' },
  { id: 'banane', word: 'BANANE', category: 'food-nature', color: 'yellow', imagePath: './cards/banane.webp' },
  { id: 'eis', word: 'EIS', category: 'food-nature', color: 'green', imagePath: './cards/eis.webp' },
  { id: 'kuchen', word: 'KUCHEN', category: 'food-nature', color: 'blue', imagePath: './cards/kuchen.webp' },
  { id: 'pizza', word: 'PIZZA', category: 'food-nature', color: 'red', imagePath: './cards/pizza.svg' },
  { id: 'sonne', word: 'SONNE', category: 'food-nature', color: 'yellow', imagePath: './cards/sonne.svg' },
  { id: 'regenbogen', word: 'REGENBOGEN', category: 'food-nature', color: 'green', imagePath: './cards/regenbogen.webp' },
  { id: 'schneemann', word: 'SCHNEEMANN', category: 'food-nature', color: 'blue', imagePath: './cards/schneemann.webp' },
  { id: 'blume', word: 'BLUME', category: 'food-nature', color: 'red', imagePath: './cards/blume.svg' },
  { id: 'baum', word: 'BAUM', category: 'food-nature', color: 'yellow', imagePath: './cards/baum.svg' },
  { id: 'mond', word: 'MOND', category: 'food-nature', color: 'green', imagePath: './cards/mond.svg' },
  { id: 'stern', word: 'STERN', category: 'food-nature', color: 'blue', imagePath: './cards/stern.svg' },

  // --- Expansion Pack (+48 cards -> 96 total) ---

  // Animals +12
  { id: 'giraffe', word: 'GIRAFFE', category: 'animals', color: 'red', imagePath: './cards/giraffe.svg' },
  { id: 'kuh', word: 'KUH', category: 'animals', color: 'yellow', imagePath: './cards/kuh.svg' },
  { id: 'schwein', word: 'SCHWEIN', category: 'animals', color: 'green', imagePath: './cards/schwein.svg' },
  { id: 'ente', word: 'ENTE', category: 'animals', color: 'blue', imagePath: './cards/ente.svg' },
  { id: 'pferd', word: 'PFERD', category: 'animals', color: 'red', imagePath: './cards/pferd.svg' },
  { id: 'krokodil', word: 'KROKODIL', category: 'animals', color: 'yellow', imagePath: './cards/krokodil.svg' },
  { id: 'eule', word: 'EULE', category: 'animals', color: 'green', imagePath: './cards/eule.svg' },
  { id: 'baer', word: 'BÄR', category: 'animals', color: 'blue', imagePath: './cards/baer.svg' },
  { id: 'marienkaefer', word: 'MARIENKÄFER', category: 'animals', color: 'red', imagePath: './cards/marienkaefer.svg' },
  { id: 'delfin', word: 'DELFIN', category: 'animals', color: 'yellow', imagePath: './cards/delfin.svg' },
  { id: 'schaf', word: 'SCHAF', category: 'animals', color: 'green', imagePath: './cards/schaf.svg' },
  { id: 'schlange', word: 'SCHLANGE', category: 'animals', color: 'blue', imagePath: './cards/schlange.svg' },

  // Actions +12
  { id: 'huepfen', word: 'HÜPFEN', category: 'actions', color: 'red', imagePath: './cards/huepfen.svg' },
  { id: 'klatschen', word: 'KLATSCHEN', category: 'actions', color: 'yellow', imagePath: './cards/klatschen.svg' },
  { id: 'lachen', word: 'LACHEN', category: 'actions', color: 'green', imagePath: './cards/lachen.svg' },
  { id: 'lesen', word: 'LESEN', category: 'actions', color: 'blue', imagePath: './cards/lesen.svg' },
  { id: 'essen', word: 'ESSEN', category: 'actions', color: 'red', imagePath: './cards/essen.svg' },
  { id: 'trinken', word: 'TRINKEN', category: 'actions', color: 'yellow', imagePath: './cards/trinken.svg' },
  { id: 'telefonieren', word: 'TELEFONIEREN', category: 'actions', color: 'green', imagePath: './cards/telefonieren.svg' },
  { id: 'klettern', word: 'KLETTERN', category: 'actions', color: 'blue', imagePath: './cards/klettern.svg' },
  { id: 'bauen', word: 'BAUEN', category: 'actions', color: 'red', imagePath: './cards/bauen.svg' },
  { id: 'winken', word: 'WINKEN', category: 'actions', color: 'yellow', imagePath: './cards/winken.svg' },
  { id: 'rennen', word: 'RENNEN', category: 'actions', color: 'green', imagePath: './cards/rennen.svg' },
  { id: 'giessen', word: 'GIESSEN', category: 'actions', color: 'blue', imagePath: './cards/giessen.svg' },

  // Objects & Vehicles +12
  { id: 'feuerwehr', word: 'FEUERWEHR', category: 'objects', color: 'red', imagePath: './cards/feuerwehr.svg' },
  { id: 'bagger', word: 'BAGGER', category: 'objects', color: 'yellow', imagePath: './cards/bagger.svg' },
  { id: 'traktor', word: 'TRAKTOR', category: 'objects', color: 'green', imagePath: './cards/traktor.svg' },
  { id: 'fahrrad', word: 'FAHRRAD', category: 'objects', color: 'blue', imagePath: './cards/fahrrad.svg' },
  { id: 'trommel', word: 'TROMMEL', category: 'objects', color: 'red', imagePath: './cards/trommel.svg' },
  { id: 'schluessel', word: 'SCHLÜSSEL', category: 'objects', color: 'yellow', imagePath: './cards/schluessel.svg' },
  { id: 'brille', word: 'BRILLE', category: 'objects', color: 'green', imagePath: './cards/brille.svg' },
  { id: 'uhr', word: 'UHR', category: 'objects', color: 'blue', imagePath: './cards/uhr.svg' },
  { id: 'bett', word: 'BETT', category: 'objects', color: 'red', imagePath: './cards/bett.svg' },
  { id: 'stiefel', word: 'STIEFEL', category: 'objects', color: 'yellow', imagePath: './cards/stiefel.svg' },
  { id: 'rucksack', word: 'RUCKSACK', category: 'objects', color: 'green', imagePath: './cards/rucksack.svg' },
  { id: 'schloss', word: 'SCHLOSS', category: 'objects', color: 'blue', imagePath: './cards/schloss.svg' },

  // Food & Nature +12
  { id: 'erdbeere', word: 'ERDBEERE', category: 'food-nature', color: 'red', imagePath: './cards/erdbeere.svg' },
  { id: 'kaese', word: 'KÄSE', category: 'food-nature', color: 'yellow', imagePath: './cards/kaese.svg' },
  { id: 'brezel', word: 'BREZEL', category: 'food-nature', color: 'green', imagePath: './cards/brezel.svg' },
  { id: 'karotte', word: 'KAROTTE', category: 'food-nature', color: 'blue', imagePath: './cards/karotte.svg' },
  { id: 'wassermelone', word: 'WASSERMELONE', category: 'food-nature', color: 'red', imagePath: './cards/wassermelone.svg' },
  { id: 'wolke', word: 'WOLKE', category: 'food-nature', color: 'yellow', imagePath: './cards/wolke.svg' },
  { id: 'pilz', word: 'PILZ', category: 'food-nature', color: 'green', imagePath: './cards/pilz.svg' },
  { id: 'berg', word: 'BERG', category: 'food-nature', color: 'blue', imagePath: './cards/berg.svg' },
  { id: 'kirsche', word: 'KIRSCHE', category: 'food-nature', color: 'red', imagePath: './cards/kirsche.svg' },
  { id: 'mais', word: 'MAIS', category: 'food-nature', color: 'yellow', imagePath: './cards/mais.svg' },
  { id: 'palme', word: 'PALME', category: 'food-nature', color: 'green', imagePath: './cards/palme.svg' },
  { id: 'blitz', word: 'BLITZ', category: 'food-nature', color: 'blue', imagePath: './cards/blitz.svg' },

  // --- Kids Variety Pack (+48 cards -> 144 total) ---
  // Animals +12
  { id: 'fuchs', word: 'FUCHS', category: 'animals', color: 'red', imagePath: './cards/fuchs.svg' },
  { id: 'igel', word: 'IGEL', category: 'animals', color: 'yellow', imagePath: './cards/igel.svg' },
  { id: 'maus', word: 'MAUS', category: 'animals', color: 'green', imagePath: './cards/maus.svg' },
  { id: 'koala', word: 'KOALA', category: 'animals', color: 'blue', imagePath: './cards/koala.svg' },
  { id: 'panda', word: 'PANDA', category: 'animals', color: 'red', imagePath: './cards/panda.svg' },
  { id: 'zebra', word: 'ZEBRA', category: 'animals', color: 'yellow', imagePath: './cards/zebra.svg' },
  { id: 'flamingo', word: 'FLAMINGO', category: 'animals', color: 'green', imagePath: './cards/flamingo.svg' },
  { id: 'krake', word: 'KRAKE', category: 'animals', color: 'blue', imagePath: './cards/krake.svg' },
  { id: 'papagei', word: 'PAPAGEI', category: 'animals', color: 'red', imagePath: './cards/papagei.svg' },
  { id: 'kaenguru', word: 'KÄNGURU', category: 'animals', color: 'yellow', imagePath: './cards/kaenguru.svg' },
  { id: 'nilpferd', word: 'NILPFERD', category: 'animals', color: 'green', imagePath: './cards/nilpferd.svg' },
  { id: 'wal', word: 'WAL', category: 'animals', color: 'blue', imagePath: './cards/wal.svg' },

  // Actions +12
  { id: 'backen', word: 'BACKEN', category: 'actions', color: 'red', imagePath: './cards/backen.svg' },
  { id: 'fliegen', word: 'FLIEGEN', category: 'actions', color: 'yellow', imagePath: './cards/fliegen.svg' },
  { id: 'tauchen', word: 'TAUCHEN', category: 'actions', color: 'green', imagePath: './cards/tauchen.svg' },
  { id: 'turnen', word: 'TURNEN', category: 'actions', color: 'blue', imagePath: './cards/turnen.svg' },
  { id: 'fotografieren', word: 'FOTOGRAFIEREN', category: 'actions', color: 'red', imagePath: './cards/fotografieren.svg' },
  { id: 'reiten', word: 'REITEN', category: 'actions', color: 'yellow', imagePath: './cards/reiten.svg' },
  { id: 'angeln', word: 'ANGELN', category: 'actions', color: 'green', imagePath: './cards/angeln.svg' },
  { id: 'puzzeln', word: 'PUZZELN', category: 'actions', color: 'blue', imagePath: './cards/puzzeln.svg' },
  { id: 'staubsaugen', word: 'STAUBSAUGEN', category: 'actions', color: 'red', imagePath: './cards/staubsaugen.svg' },
  { id: 'schlitten-fahren', word: 'SCHLITTEN FAHREN', category: 'actions', color: 'yellow', imagePath: './cards/schlitten-fahren.svg' },
  { id: 'seifenblasen', word: 'SEIFENBLASEN PUSTEN', category: 'actions', color: 'green', imagePath: './cards/seifenblasen.svg' },
  { id: 'trompeten', word: 'TROMPETE SPIELEN', category: 'actions', color: 'blue', imagePath: './cards/trompeten.svg' },

  // Objects & Vehicles +12
  { id: 'polizeiauto', word: 'POLIZEIAUTO', category: 'objects', color: 'red', imagePath: './cards/polizeiauto.svg' },
  { id: 'krankenwagen', word: 'KRANKENWAGEN', category: 'objects', color: 'yellow', imagePath: './cards/krankenwagen.svg' },
  { id: 'hubschrauber', word: 'HUBSCHRAUBER', category: 'objects', color: 'green', imagePath: './cards/hubschrauber.svg' },
  { id: 'piratenschiff', word: 'PIRATENSCHIFF', category: 'objects', color: 'blue', imagePath: './cards/piratenschiff.svg' },
  { id: 'zauberstab', word: 'ZAUBERSTAB', category: 'objects', color: 'red', imagePath: './cards/zauberstab.svg' },
  { id: 'taschenlampe', word: 'TASCHENLAMPE', category: 'objects', color: 'yellow', imagePath: './cards/taschenlampe.svg' },
  { id: 'schatztruhe', word: 'SCHATZTRUHE', category: 'objects', color: 'green', imagePath: './cards/schatztruhe.svg' },
  { id: 'drachen', word: 'DRACHEN', category: 'objects', color: 'blue', imagePath: './cards/drachen.svg' },
  { id: 'eimer-schaufel', word: 'EIMER & SCHAUFEL', category: 'objects', color: 'red', imagePath: './cards/eimer-schaufel.svg' },
  { id: 'kamera', word: 'KAMERA', category: 'objects', color: 'yellow', imagePath: './cards/kamera.svg' },
  { id: 'roller', word: 'ROLLER', category: 'objects', color: 'green', imagePath: './cards/roller.svg' },
  { id: 'zelt', word: 'ZELT', category: 'objects', color: 'blue', imagePath: './cards/zelt.svg' },

  // Food & Nature +12
  { id: 'pfannkuchen', word: 'PFANNKUCHEN', category: 'food-nature', color: 'red', imagePath: './cards/pfannkuchen.svg' },
  { id: 'ananas', word: 'ANANAS', category: 'food-nature', color: 'yellow', imagePath: './cards/ananas.svg' },
  { id: 'trauben', word: 'TRAUBEN', category: 'food-nature', color: 'green', imagePath: './cards/trauben.svg' },
  { id: 'brokkoli', word: 'BROKKOLI', category: 'food-nature', color: 'blue', imagePath: './cards/brokkoli.svg' },
  { id: 'donut', word: 'DONUT', category: 'food-nature', color: 'red', imagePath: './cards/donut.svg' },
  { id: 'popcorn', word: 'POPCORN', category: 'food-nature', color: 'yellow', imagePath: './cards/popcorn.svg' },
  { id: 'lutscher', word: 'LUTSCHER', category: 'food-nature', color: 'green', imagePath: './cards/lutscher.svg' },
  { id: 'vulkan', word: 'VULKAN', category: 'food-nature', color: 'blue', imagePath: './cards/vulkan.svg' },
  { id: 'wasserfall', word: 'WASSERFALL', category: 'food-nature', color: 'red', imagePath: './cards/wasserfall.svg' },
  { id: 'kaktus', word: 'KAKTUS', category: 'food-nature', color: 'yellow', imagePath: './cards/kaktus.svg' },
  { id: 'kleeblatt', word: 'KLEEBLATT', category: 'food-nature', color: 'green', imagePath: './cards/kleeblatt.svg' },
  { id: 'kristall', word: 'KRISTALL', category: 'food-nature', color: 'blue', imagePath: './cards/kristall.svg' },
];