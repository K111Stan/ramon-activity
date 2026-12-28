export type TileColor = 'red' | 'yellow' | 'green' | 'blue';

export type GameMode = 'teams' | 'individual' | 'cooperative' | 'one-vs-all';

export type BoardLength = 'short' | 'medium' | 'long';

export type ActivityType = 'mime' | 'explain' | 'draw';

export type TimerOption = 0 | 60 | 90 | 120;

export type CardCategory = 'animals' | 'actions' | 'objects' | 'food-nature';

export interface GameCard {
  id: string;
  word: string;
  category: CardCategory;
  color: TileColor;
  imagePath: string;
}

export type ElephantColor = 'blue' | 'coral' | 'sun' | 'mint';

export type PlayerAgeGroup = 'child' | 'adult';

export type AdultTimerOption = 20 | 30 | 45;

export type FigureType =
  | 'elephant'
  | 'lion'
  | 'bunny'
  | 'frog'
  | 'cat'
  | 'bisasam'
  | 'glumanda'
  | 'schiggy'
  | 'pikachu'
  | 'evoli'
  | 'mickey'
  | 'minnie'
  | 'elsa'
  | 'olaf'
  | 'rapunzel'
  | 'mother-gothel'
  | 'simba'
  | 'stitch'
  | 'arielle'
  | 'unicorn'
  | 'gingerbread-man'
  | 'gingerbread-woman';

export type FigureCategory = 'animals' | 'pokemon' | 'disney' | 'fantasy';

export interface Player {
  id: string;
  name: string;
  teamId: string;
  elephantColor: ElephantColor;
  figure?: FigureType;
  ageGroup?: PlayerAgeGroup;
}

export interface ElephantToken {
  id: string;
  label: string;
  color: ElephantColor;
  figure: FigureType;
  position: number;
  memberIds: string[];
}

export interface BoardTile {
  index: number;
  type: 'start' | 'footprint' | 'lake';
  color?: TileColor;
}

export type GamePhase =
  | 'SETUP'
  | 'BOARD'
  | 'EYES_CLOSED'
  | 'CARD_REVEAL'
  | 'ACTION_PHASE'
  | 'ROUND_RESULT'
  | 'VICTORY';

export interface RoundResultInfo {
  guessed: boolean;
  card: GameCard;
  activity: ActivityType;
  actorPlayerId: string;
  guesserPlayerId?: string;
  movedTokenIds: string[];
  previousPositions: Record<string, number>;
  newPositions: Record<string, number>;
}

export type BoardTheme =
  | 'meadow'
  | 'disney-castle'
  | 'frozen-palace'
  | 'coral-reef'
  | 'candy-land'
  | 'pokemon-valley';

export interface GameSettings {
  mode: GameMode;
  boardLength: BoardLength;
  boardTheme?: BoardTheme;
  timerSeconds: TimerOption;
  adultTimerSeconds?: AdultTimerOption;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  teamFigures?: { 'team-1': FigureType; 'team-2': FigureType };
  coopFigure?: FigureType;
  presenterPlayerId?: string;
}

export interface GameState {
  phase: GamePhase;
  settings: GameSettings;
  players: Player[];
  tokens: ElephantToken[];
  board: BoardTile[];
  drawPile: GameCard[];
  discardPile: GameCard[];
  activePlayerIndex: number;
  teamTurnCounters: Record<string, number>;
  activeTeamIndex: number;
  currentCard: GameCard | null;
  currentActivity: ActivityType | null;
  pendingGuesserSelection: boolean;
  roundResult: RoundResultInfo | null;
  winnerTokenIds: string[];
  roundsPlayed: number;
  cardsGuessed: number;
}

export type GameAction =
  | {
      type: 'START_GAME';
      settings: GameSettings;
      players: Player[];
    }
  | { type: 'DRAW_CARD' }
  | { type: 'CONFIRM_EYES_CLOSED' }
  | { type: 'SKIP_CARD' }
  | { type: 'SELECT_ACTIVITY'; activity: ActivityType }
  | { type: 'RESOLVE_ROUND'; guessed: boolean }
  | { type: 'CONFIRM_GUESSER'; guesserPlayerId?: string }
  | { type: 'CONTINUE_AFTER_RESULT' }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'TOGGLE_VOICE' }
  | { type: 'PLAY_AGAIN' }
  | { type: 'BACK_TO_SETUP' };
