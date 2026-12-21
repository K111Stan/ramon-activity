import type { FigureType } from '../types/game';

export type PokemonFigureType =
  | 'bisasam'
  | 'glumanda'
  | 'schiggy'
  | 'pikachu'
  | 'evoli';

const POKEMON_FIGURE_SET = new Set<string>([
  'bisasam',
  'glumanda',
  'schiggy',
  'pikachu',
  'evoli',
]);

export function isPokemonFigure(figure: FigureType): figure is PokemonFigureType {
  return POKEMON_FIGURE_SET.has(figure);
}

export const POKEMON_CROWN_OFFSETS: Record<PokemonFigureType, number> = {
  bisasam: -58,
  glumanda: -58,
  schiggy: -57,
  pikachu: -64,
  evoli: -63,
};

const WARM_INK = '#4A3F3A';
const EYE_INK = '#2C2A3A';
const CHEEK_PINK = '#FF9FA6';

// Bisasam (Bulbasaur) palette
const BISA_TEAL = '#69C2AF';
const BISA_TEAL_LIGHT = '#95DFCF';
const BISA_TEAL_SHADE = '#4EA593';
const BISA_SPOT = '#2E7D6B';
const BISA_BULB = '#56A84C';
const BISA_BULB_HI = '#80CE67';
const BISA_BULB_DARK = '#3E8337';
const BISA_EYE_RUBY = '#CC3B4C';
const BISA_EYE_AMBER = '#E67A45';

// Glumanda (Charmander) palette
const GLU_ORANGE = '#F78E45';
const GLU_ORANGE_HI = '#FFB370';
const GLU_ORANGE_DARK = '#A44917';
const GLU_CREAM = '#FDE9C4';
const GLU_EYE_TEAL = '#26798A';
const GLU_FLAME_OUT = '#FF6B24';
const GLU_FLAME_MID = '#FFB72B';
const GLU_FLAME_CORE = '#FFF27A';

// Schiggy (Squirtle) palette
const SCHIG_BLUE = '#6BC3E8';
const SCHIG_BLUE_HI = '#A2DDF6';
const SCHIG_BLUE_DARK = '#2B729E';
const SCHIG_SHELL = '#9E6034';
const SCHIG_SHELL_DARK = '#5F361A';
const SCHIG_BELLY = '#EFD7A8';
const SCHIG_BELLY_DARK = '#A8824B';
const SCHIG_EYE_BROWN = '#7C3E24';

// Pikachu palette
const PIKA_YELLOW = '#FAD63B';
const PIKA_YELLOW_HI = '#FFF08A';
const PIKA_YELLOW_DARK = '#A37714';
const PIKA_TAIL_BROWN = '#8C5425';
const PIKA_CHEEK_RED = '#EE4B4B';
const PIKA_CHEEK_DARK = '#B82929';

// Evoli (Eevee) palette
const EVOLI_BROWN = '#B87D4B';
const EVOLI_BROWN_HI = '#D49B68';
const EVOLI_BROWN_DARK = '#6B4221';
const EVOLI_EAR_IN = '#5D3A21';
const EVOLI_CREAM = '#F7EAD0';
const EVOLI_CREAM_DARK = '#AE8658';
const EVOLI_EYE_BROWN = '#6D3E1E';

function renderPokemonAvatarArtwork(figure: PokemonFigureType) {
  switch (figure) {
    case 'bisasam': {
      return (
        <>
          {/* Layered leafy green onion-bulb peeking behind head */}
          <path
            d="M21 25C15 18.5 18.5 10.5 25.5 9.5C28.2 5.2 35.8 5.2 38.5 9.5C45.5 10.5 49 18.5 43 25z"
            fill={BISA_BULB}
            stroke={BISA_BULB_DARK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Center & side leaf folds */}
          <path
            d="M25.5 21.5C24.5 14.5 28.2 9.2 32 6.8C35.8 9.2 39.5 14.5 38.5 21.5"
            fill={BISA_BULB_HI}
            opacity="0.72"
            stroke={BISA_BULB_DARK}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M21.5 15.8c2.6-2 5.8-2.2 8.2-0.6M42.5 15.8c-2.6-2-5.8-2.2-8.2-0.6"
            stroke={BISA_BULB_DARK}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.65"
            fill="none"
          />
          {/* Cute small triangular ears */}
          <path
            d="M14 29L12.5 15.5Q18.5 16.5 23.5 22.8z"
            fill={BISA_TEAL}
            stroke={BISA_SPOT}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M50 29L51.5 15.5Q45.5 16.5 40.5 22.8z"
            fill={BISA_TEAL}
            stroke={BISA_SPOT}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Wide cute rounded teal-green face */}
          <ellipse
            cx="32"
            cy="39.5"
            rx="22"
            ry="17.8"
            fill={BISA_TEAL}
            stroke={BISA_SPOT}
            strokeWidth="2.2"
          />
          {/* Soft top-left highlight */}
          <ellipse
            cx="24.5"
            cy="27.2"
            rx="6.2"
            ry="2.5"
            fill={BISA_TEAL_LIGHT}
            opacity="0.65"
            transform="rotate(-14 24.5 27.2)"
          />
          {/* Darker teal forehead & cheek spots */}
          <path
            d="M27.5 25.2L32 22.2L36.5 25.2L33.2 29.8Z"
            fill={BISA_SPOT}
            opacity="0.88"
          />
          <ellipse
            cx="39.5"
            cy="27.8"
            rx="3.2"
            ry="2.2"
            fill={BISA_SPOT}
            opacity="0.85"
            transform="rotate(18 39.5 27.8)"
          />
          <circle cx="22.8" cy="29.4" r="2.2" fill={BISA_SPOT} opacity="0.72" />
          <ellipse cx="14.6" cy="40.5" rx="2.8" ry="2.2" fill={BISA_SPOT} opacity="0.65" />
          <ellipse cx="49.2" cy="39.2" rx="2.6" ry="2" fill={BISA_SPOT} opacity="0.6" />
          {/* Rosy cheeks */}
          <ellipse cx="17.5" cy="43.8" rx="3.8" ry="2.4" fill={CHEEK_PINK} opacity="0.58" />
          <ellipse cx="46.5" cy="43.8" rx="3.8" ry="2.4" fill={CHEEK_PINK} opacity="0.58" />
          {/* Expressive ruby-amber glossy eyes */}
          <ellipse cx="22.2" cy="37.2" rx="5.1" ry="5.5" fill={BISA_EYE_RUBY} stroke={WARM_INK} strokeWidth="1.6" />
          <ellipse cx="22.2" cy="39.1" rx="3.4" ry="2.1" fill={BISA_EYE_AMBER} opacity="0.7" />
          <ellipse cx="22.8" cy="37" rx="2.5" ry="3.2" fill={EYE_INK} />
          <circle cx="24" cy="35.1" r="1.5" fill="#FFFFFF" />
          <circle cx="20.6" cy="39.2" r="0.85" fill="#FFFFFF" />
          <ellipse cx="41.8" cy="37.2" rx="5.1" ry="5.5" fill={BISA_EYE_RUBY} stroke={WARM_INK} strokeWidth="1.6" />
          <ellipse cx="41.8" cy="39.1" rx="3.4" ry="2.1" fill={BISA_EYE_AMBER} opacity="0.7" />
          <ellipse cx="41.2" cy="37" rx="2.5" ry="3.2" fill={EYE_INK} />
          <circle cx="42.6" cy="35.1" r="1.5" fill="#FFFFFF" />
          <circle cx="39.6" cy="39.2" r="0.85" fill="#FFFFFF" />
          {/* Cute tiny nostrils */}
          <circle cx="29.4" cy="41.8" r="0.95" fill={WARM_INK} />
          <circle cx="34.6" cy="41.8" r="0.95" fill={WARM_INK} />
          {/* Wide cheerful smile with tiny corner fangs */}
          <path
            d="M19.8 45.4C24.8 53.8 39.2 53.8 44.2 45.4C38.8 47.4 25.2 47.4 19.8 45.4z"
            fill="#9E3B4A"
            stroke={WARM_INK}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M25.8 49.6c3.2-2.2 9.2-2.2 12.4 0-3.4 2.6-9 2.6-12.4 0z"
            fill="#F48A9B"
          />
          <path d="M23.5 46.2l1.2 2.4 1.6-1.9zM40.5 46.2l-1.2 2.4-1.6-1.9z" fill="#FFFFFF" />
        </>
      );
    }

    case 'glumanda': {
      return (
        <>
          {/* Glowing little orange-yellow flame peeking behind the right side */}
          <g>
            <path
              d="M49.5 40.5C58 37.5 60 28 53.2 20.5C53.6 25.2 50.8 27.6 48.5 28.4C46.5 32.5 45.8 37.2 49.5 40.5z"
              fill={GLU_FLAME_OUT}
              stroke={GLU_ORANGE_DARK}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M50.2 38.6C55.4 36.4 56.6 30 52.4 24.8C52 28.4 49.6 30 48.4 31.8C47.8 34.4 48.2 37.2 50.2 38.6z"
              fill={GLU_FLAME_MID}
            />
            <ellipse cx="51" cy="35" rx="2.1" ry="3.2" fill={GLU_FLAME_CORE} />
          </g>
          {/* Cheerful bright warm-orange rounded head */}
          <path
            d="M31 11.5C43 11.5 50.5 20.5 50.5 32.5C50.5 45.8 42.6 54.5 30.8 54.5C18.8 54.5 11.2 46.2 11.2 33.2C11.2 20.8 18.8 11.5 31 11.5z"
            fill={GLU_ORANGE}
            stroke={GLU_ORANGE_DARK}
            strokeWidth="2.2"
          />
          {/* Forehead shine */}
          <ellipse
            cx="24.2"
            cy="19"
            rx="6.8"
            ry="3"
            fill={GLU_ORANGE_HI}
            opacity="0.72"
            transform="rotate(-18 24.2 19)"
          />
          {/* Soft cream chin hint */}
          <ellipse cx="30.8" cy="51.2" rx="10.2" ry="3" fill={GLU_CREAM} opacity="0.92" />
          {/* Friendly raised eyebrows */}
          <path
            d="M17.5 24.2q4-3.2 8-0.6M36 23.6q4-2.6 8 0.6"
            stroke={GLU_ORANGE_DARK}
            strokeWidth="1.9"
            strokeLinecap="round"
            fill="none"
          />
          {/* Big expressive teal-dark glossy eyes */}
          <ellipse cx="22" cy="31.5" rx="4.9" ry="5.8" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.4" />
          <ellipse cx="22.8" cy="32.2" rx="3.4" ry="4.4" fill={GLU_EYE_TEAL} />
          <ellipse cx="23" cy="32.4" rx="2.1" ry="3" fill={EYE_INK} />
          <circle cx="24" cy="29.6" r="1.5" fill="#FFFFFF" />
          <circle cx="21" cy="34.2" r="0.8" fill="#FFFFFF" />
          <ellipse cx="39.8" cy="31.5" rx="4.9" ry="5.8" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.4" />
          <ellipse cx="39" cy="32.2" rx="3.4" ry="4.4" fill={GLU_EYE_TEAL} />
          <ellipse cx="38.8" cy="32.4" rx="2.1" ry="3" fill={EYE_INK} />
          <circle cx="40.2" cy="29.6" r="1.5" fill="#FFFFFF" />
          <circle cx="37.2" cy="34.2" r="0.8" fill="#FFFFFF" />
          {/* Tiny nostrils */}
          <circle cx="28.4" cy="36.8" r="1" fill={WARM_INK} />
          <circle cx="33.4" cy="36.8" r="1" fill={WARM_INK} />
          {/* Rosy cheeks */}
          <ellipse cx="16.4" cy="39.6" rx="3.8" ry="2.4" fill={CHEEK_PINK} opacity="0.62" />
          <ellipse cx="45.2" cy="39.6" rx="3.8" ry="2.4" fill={CHEEK_PINK} opacity="0.62" />
          {/* Wide happy smile with two tiny white corner fangs */}
          <path
            d="M17.8 40.6C22.4 51.2 39.2 51.2 43.8 40.6C38.2 43 23.4 43 17.8 40.6z"
            fill="#9E2D35"
            stroke={WARM_INK}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M24.2 45.6c3.2-2.4 10-2.4 13.2 0-3.6 3.1-9.6 3.1-13.2 0z"
            fill="#F27E8C"
          />
          <path d="M21.2 41.8l1.6 3.2 2-2.5zM40.4 41.8l-1.6 3.2-2-2.5z" fill="#FFFFFF" />
        </>
      );
    }

    case 'schiggy': {
      return (
        <>
          {/* Warm brown & cream turtle shell rim peeking behind */}
          <path
            d="M10.5 41C10.5 52.5 20.5 58 32 58s21.5-5.5 21.5-17c0-2.6-1-4.6-2.4-6H12.9C11.5 36.4 10.5 38.4 10.5 41z"
            fill={SCHIG_SHELL}
            stroke={SCHIG_SHELL_DARK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M12.2 45.5c5.8 7 12.8 9.2 19.8 9.2s14-2.2 19.8-9.2"
            stroke={SCHIG_BELLY}
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
          {/* Adorable sky-blue round turtle head */}
          <circle
            cx="32"
            cy="31"
            r="19.8"
            fill={SCHIG_BLUE}
            stroke={SCHIG_BLUE_DARK}
            strokeWidth="2.2"
          />
          {/* Gentle forehead glossy highlight */}
          <ellipse
            cx="24.8"
            cy="18.2"
            rx="7"
            ry="3"
            fill={SCHIG_BLUE_HI}
            opacity="0.72"
            transform="rotate(-18 24.8 18.2)"
          />
          {/* Soft rounded chin snout hint */}
          <ellipse cx="32" cy="43.2" rx="11.8" ry="6.2" fill={SCHIG_BLUE_HI} opacity="0.34" />
          {/* Friendly little brow curves */}
          <path
            d="M19.8 22.8q3.4-2.2 6.6-0.4M37.6 22.4q3.2-1.8 6.6 0.4"
            stroke={SCHIG_BLUE_DARK}
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />
          {/* Big glossy warm-brown eyes */}
          <ellipse cx="23.4" cy="29.8" rx="4.9" ry="5.6" fill={SCHIG_EYE_BROWN} stroke={EYE_INK} strokeWidth="1.5" />
          <ellipse cx="23.4" cy="31.8" rx="3.4" ry="2.2" fill="#B5653B" opacity="0.6" />
          <ellipse cx="24" cy="29.4" rx="2.5" ry="3.3" fill={EYE_INK} />
          <circle cx="25.2" cy="27.2" r="1.55" fill="#FFFFFF" />
          <circle cx="21.8" cy="31.8" r="0.85" fill="#FFFFFF" />
          <ellipse cx="40.6" cy="29.8" rx="4.9" ry="5.6" fill={SCHIG_EYE_BROWN} stroke={EYE_INK} strokeWidth="1.5" />
          <ellipse cx="40.6" cy="31.8" rx="3.4" ry="2.2" fill="#B5653B" opacity="0.6" />
          <ellipse cx="40" cy="29.4" rx="2.5" ry="3.3" fill={EYE_INK} />
          <circle cx="41.2" cy="27.2" r="1.55" fill="#FFFFFF" />
          <circle cx="38.2" cy="31.8" r="0.85" fill="#FFFFFF" />
          {/* Cute tiny nostrils */}
          <circle cx="29.8" cy="35.6" r="0.85" fill={SCHIG_BLUE_DARK} />
          <circle cx="34.2" cy="35.6" r="0.85" fill={SCHIG_BLUE_DARK} />
          {/* Rosy cheeks */}
          <ellipse cx="17.8" cy="38.2" rx="3.7" ry="2.3" fill={CHEEK_PINK} opacity="0.62" />
          <ellipse cx="46.2" cy="38.2" rx="3.7" ry="2.3" fill={CHEEK_PINK} opacity="0.62" />
          {/* Happy wide smile */}
          <path
            d="M19.8 39.2C24.2 49 39.8 49 44.2 39.2C38.6 41.6 25.4 41.6 19.8 39.2z"
            fill="#A63A4B"
            stroke={WARM_INK}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M25.4 43.4c3.2-2.2 10-2.2 13.2 0-3.4 2.8-9.8 2.8-13.2 0z"
            fill="#F48A9B"
          />
        </>
      );
    }

    case 'pikachu': {
      return (
        <>
          {/* Tall pointed left yellow ear with crisp dark-black tip */}
          <path
            d="M18 28L7.5 8.5C6.5 6.8 8.2 5.4 10.2 6.4L24.5 21z"
            fill={PIKA_YELLOW}
            stroke={PIKA_YELLOW_DARK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M12.2 17.2L7.5 8.5C6.5 6.8 8.2 5.4 10.2 6.4L16.8 13.2C15 14 13.4 15.6 12.2 17.2z"
            fill={EYE_INK}
          />
          {/* Tall pointed right yellow ear with crisp dark-black tip */}
          <path
            d="M46 28L56.5 8.5C57.5 6.8 55.8 5.4 53.8 6.4L39.5 21z"
            fill={PIKA_YELLOW}
            stroke={PIKA_YELLOW_DARK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M51.8 17.2L56.5 8.5C57.5 6.8 55.8 5.4 53.8 6.4L47.2 13.2C49 14 50.6 15.6 51.8 17.2z"
            fill={EYE_INK}
          />
          {/* Plump sunny-yellow chubby round face */}
          <path
            d="M32 17.5C44.2 17.5 52 25.5 52 36.2C52 40.2 53.6 43 52.8 47C51.4 53.8 43 57 32 57C21 57 12.6 53.8 11.2 47C10.4 43 12 40.2 12 36.2C12 25.5 19.8 17.5 32 17.5z"
            fill={PIKA_YELLOW}
            stroke={PIKA_YELLOW_DARK}
            strokeWidth="2.2"
          />
          {/* Forehead shine */}
          <ellipse
            cx="26"
            cy="23.8"
            rx="6.6"
            ry="2.6"
            fill={PIKA_YELLOW_HI}
            opacity="0.72"
            transform="rotate(-14 26 23.8)"
          />
          {/* Vivid red circular electric cheek pouches */}
          <circle
            cx="17.8"
            cy="44.2"
            r="5.6"
            fill={PIKA_CHEEK_RED}
            stroke={PIKA_CHEEK_DARK}
            strokeWidth="1.4"
          />
          <ellipse cx="16" cy="42.2" rx="1.9" ry="1.1" fill="#FFB2B2" opacity="0.75" transform="rotate(-24 16 42.2)" />
          <circle
            cx="46.2"
            cy="44.2"
            r="5.6"
            fill={PIKA_CHEEK_RED}
            stroke={PIKA_CHEEK_DARK}
            strokeWidth="1.4"
          />
          <ellipse cx="44.4" cy="42.2" rx="1.9" ry="1.1" fill="#FFB2B2" opacity="0.75" transform="rotate(-24 44.4 42.2)" />
          {/* Big glossy dark eyes */}
          <circle cx="22.8" cy="34.2" r="4.6" fill={EYE_INK} />
          <circle cx="24.2" cy="32.4" r="1.75" fill="#FFFFFF" />
          <circle cx="21.4" cy="35.8" r="0.85" fill="#FFFFFF" />
          <circle cx="41.2" cy="34.2" r="4.6" fill={EYE_INK} />
          <circle cx="40.2" cy="32.4" r="1.75" fill="#FFFFFF" />
          <circle cx="42.6" cy="35.8" r="0.85" fill="#FFFFFF" />
          {/* Tiny dark nose */}
          <path d="M30.2 38.6h3.6L32 40.6z" fill={EYE_INK} />
          {/* Sweet cat-like "w" smile with tiny joyful tongue peek */}
          <path
            d="M28 45.2C29.4 49.4 34.6 49.4 36 45.2z"
            fill="#F27E8C"
            stroke={WARM_INK}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M25.6 43.2C26.8 46.2 30.8 46.2 32 43.4C33.2 46.2 37.2 46.2 38.4 43.2"
            stroke={WARM_INK}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      );
    }

    case 'evoli': {
      return (
        <>
          {/* Tall pointed caramel-brown left ear with dark inner ear */}
          <path
            d="M20 26C11.5 19.5 7.5 10.5 9.8 6.5C12.2 4.4 21 9.5 26 20.5z"
            fill={EVOLI_BROWN}
            stroke={EVOLI_BROWN_DARK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M19 23.2C13.8 18.4 11.4 12.2 12.4 9.6C14.6 9.8 19.8 13.8 23.2 20.2z"
            fill={EVOLI_EAR_IN}
          />
          {/* Tall pointed caramel-brown right ear with dark inner ear */}
          <path
            d="M44 26C52.5 19.5 56.5 10.5 54.2 6.5C51.8 4.4 43 9.5 38 20.5z"
            fill={EVOLI_BROWN}
            stroke={EVOLI_BROWN_DARK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M45 23.2C50.2 18.4 52.6 12.2 51.6 9.6C49.4 9.8 44.2 13.8 40.8 20.2z"
            fill={EVOLI_EAR_IN}
          />
          {/* Big super-fluffy cream neck ruff below the chin */}
          <path
            d="M14 42.5C8 46.2 9.5 53 16.5 53.5C17.8 58 24.5 59.5 28 56C30.2 59.2 33.8 59.2 36 56C39.5 59.5 46.2 58 47.5 53.5C54.5 53 56 46.2 50 42.5z"
            fill={EVOLI_CREAM}
            stroke={EVOLI_CREAM_DARK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Fluffy caramel forehead tuft */}
          <path
            d="M25.5 18.8C26.2 12.8 29.8 10.2 31.8 14.5C33.4 9.8 36.8 10.8 38.2 15.8C40.2 14.5 41.2 16.8 40.5 19.8"
            fill={EVOLI_BROWN}
            stroke={EVOLI_BROWN_DARK}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Warm caramel-brown cute fox face */}
          <ellipse
            cx="32"
            cy="33.5"
            rx="17.2"
            ry="15.2"
            fill={EVOLI_BROWN}
            stroke={EVOLI_BROWN_DARK}
            strokeWidth="2.1"
          />
          {/* Soft brow highlight */}
          <ellipse
            cx="26.5"
            cy="23.2"
            rx="5.5"
            ry="2.2"
            fill={EVOLI_BROWN_HI}
            opacity="0.58"
            transform="rotate(-14 26.5 23.2)"
          />
          {/* Big warm glossy brown eyes */}
          <ellipse cx="23.8" cy="32.2" rx="4.6" ry="5.5" fill={EVOLI_EYE_BROWN} stroke={EYE_INK} strokeWidth="1.4" />
          <ellipse cx="23.8" cy="34.2" rx="3.1" ry="2.1" fill="#A66538" opacity="0.65" />
          <ellipse cx="24.2" cy="31.8" rx="2.4" ry="3.2" fill={EYE_INK} />
          <circle cx="25.4" cy="29.4" r="1.5" fill="#FFFFFF" />
          <circle cx="22" cy="34.2" r="0.85" fill="#FFFFFF" />
          <ellipse cx="40.2" cy="32.2" rx="4.6" ry="5.5" fill={EVOLI_EYE_BROWN} stroke={EYE_INK} strokeWidth="1.4" />
          <ellipse cx="40.2" cy="34.2" rx="3.1" ry="2.1" fill="#A66538" opacity="0.65" />
          <ellipse cx="39.8" cy="31.8" rx="2.4" ry="3.2" fill={EYE_INK} />
          <circle cx="41" cy="29.4" r="1.5" fill="#FFFFFF" />
          <circle cx="38" cy="34.2" r="0.85" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="18.6" cy="38.8" rx="3.4" ry="2.1" fill={CHEEK_PINK} opacity="0.58" />
          <ellipse cx="45.4" cy="38.8" rx="3.4" ry="2.1" fill={CHEEK_PINK} opacity="0.58" />
          {/* Little black button nose */}
          <ellipse cx="32" cy="37.4" rx="2.2" ry="1.6" fill={EYE_INK} />
          <ellipse cx="31.3" cy="36.8" rx="0.8" ry="0.45" fill="#FFFFFF" opacity="0.6" />
          {/* Joyful little smile */}
          <path
            d="M27.2 41.2C29.4 45 34.6 45 36.8 41.2"
            stroke={WARM_INK}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M29.4 41.8C30.4 44.2 33.6 44.2 34.6 41.8z"
            fill="#F28290"
          />
        </>
      );
    }
  }
}

export function PokemonFigureAvatar({
  figure,
  size = 44,
  className,
}: {
  figure: PokemonFigureType;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {renderPokemonAvatarArtwork(figure)}
    </svg>
  );
}

export function PokemonBoardBody({ figure }: { figure: PokemonFigureType }) {
  switch (figure) {
    case 'bisasam': {
      return (
        <>
          {/* Layered leafy green bulb on back with gentle sway */}
          <g
            className="ea-anim-cape"
            style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
          >
            <path
              d="M-12 -24C-19 -33 -15.5 -44 -7.5 -45C-4.5 -51.5 4.5 -51.5 7.5 -45C15.5 -44 19 -33 12 -24z"
              fill={BISA_BULB}
              stroke={BISA_BULB_DARK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M-7.5 -27C-8.5 -36 -4 -44.5 0 -48.5C4 -44.5 8.5 -36 7.5 -27"
              fill={BISA_BULB_HI}
              opacity="0.72"
              stroke={BISA_BULB_DARK}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </g>
          {/* Back legs (slightly tucked behind torso) */}
          <ellipse cx="-11.5" cy="-4.5" rx="4.2" ry="4.5" fill={BISA_TEAL_SHADE} stroke={BISA_SPOT} strokeWidth="1.7" />
          <ellipse cx="11.5" cy="-4.5" rx="4.2" ry="4.5" fill={BISA_TEAL_SHADE} stroke={BISA_SPOT} strokeWidth="1.7" />
          {/* Sturdy cute teal-green body */}
          <ellipse cx="0" cy="-14.5" rx="14.2" ry="10.8" fill={BISA_TEAL} stroke={BISA_SPOT} strokeWidth="2" />
          <ellipse cx="-6.8" cy="-15.5" rx="2.8" ry="2" fill={BISA_SPOT} opacity="0.72" />
          <circle cx="8" cy="-13.5" r="2.1" fill={BISA_SPOT} opacity="0.68" />
          {/* Front sturdy cute legs resting at pedestal */}
          <path
            d="M-11 -12C-12 -8 -12.5 -4.5 -12 -1.8C-9.5 -0.8 -5.5 -0.8 -4.2 -1.8C-3.8 -4.5 -4 -8 -4.5 -11.5"
            fill={BISA_TEAL}
            stroke={BISA_SPOT}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M-10.2 -1.8l1-1.6 1 1.6M-7.2 -1.8l1-1.6 1 1.6" stroke={WARM_INK} strokeWidth="0.9" fill="#FFFFFF" />
          <path
            d="M11 -12C12 -8 12.5 -4.5 12 -1.8C9.5 -0.8 5.5 -0.8 4.2 -1.8C3.8 -4.5 4 -8 4.5 -11.5"
            fill={BISA_TEAL}
            stroke={BISA_SPOT}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M10.2 -1.8l-1-1.6-1 1.6M7.2 -1.8l-1-1.6-1 1.6" stroke={WARM_INK} strokeWidth="0.9" fill="#FFFFFF" />
          {/* Small cute triangular ears */}
          <path d="M-12.5 -32L-13.5 -42Q-8.8 -41.2 -5.5 -36.5z" fill={BISA_TEAL} stroke={BISA_SPOT} strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M12.5 -32L13.5 -42Q8.8 -41.2 5.5 -36.5z" fill={BISA_TEAL} stroke={BISA_SPOT} strokeWidth="1.9" strokeLinejoin="round" />
          {/* Big adorable teal-green head */}
          <ellipse cx="0" cy="-26.5" rx="15.2" ry="11.8" fill={BISA_TEAL} stroke={BISA_SPOT} strokeWidth="2.1" />
          {/* Forehead spots */}
          <path d="M-3 -35L0 -37.2L3 -35L0.8 -31.8Z" fill={BISA_SPOT} opacity="0.88" />
          <ellipse cx="5.8" cy="-33.2" rx="2.3" ry="1.5" fill={BISA_SPOT} opacity="0.82" transform="rotate(18 5.8 -33.2)" />
          <circle cx="-6.8" cy="-32.5" r="1.5" fill={BISA_SPOT} opacity="0.7" />
          {/* Rosy cheeks */}
          <ellipse cx="-9.8" cy="-23.6" rx="2.7" ry="1.7" fill={CHEEK_PINK} opacity="0.58" />
          <ellipse cx="9.8" cy="-23.6" rx="2.7" ry="1.7" fill={CHEEK_PINK} opacity="0.58" />
          {/* Blinking ruby-amber glossy eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <ellipse cx="-6.5" cy="-27.8" rx="3.5" ry="3.7" fill={BISA_EYE_RUBY} stroke={WARM_INK} strokeWidth="1.2" />
            <ellipse cx="-6.5" cy="-26.5" rx="2.2" ry="1.3" fill={BISA_EYE_AMBER} opacity="0.7" />
            <ellipse cx="-6.1" cy="-27.9" rx="1.7" ry="2.2" fill={EYE_INK} />
            <circle cx="-5.3" cy="-29.2" r="1" fill="#FFFFFF" />
            <ellipse cx="6.5" cy="-27.8" rx="3.5" ry="3.7" fill={BISA_EYE_RUBY} stroke={WARM_INK} strokeWidth="1.2" />
            <ellipse cx="6.5" cy="-26.5" rx="2.2" ry="1.3" fill={BISA_EYE_AMBER} opacity="0.7" />
            <ellipse cx="6.1" cy="-27.9" rx="1.7" ry="2.2" fill={EYE_INK} />
            <circle cx="6.9" cy="-29.2" r="1" fill="#FFFFFF" />
          </g>
          {/* Nostrils & wide cheerful smile */}
          <circle cx="-1.8" cy="-24.8" r="0.65" fill={WARM_INK} />
          <circle cx="1.8" cy="-24.8" r="0.65" fill={WARM_INK} />
          <path
            d="M-8 -22.4C-4.4 -16.8 4.4 -16.8 8 -22.4C4 -21 -4 -21 -8 -22.4z"
            fill="#9E3B4A"
            stroke={WARM_INK}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M-4 -19.6c2.2-1.4 5.8-1.4 8 0-2.4 1.8-5.6 1.8-8 0z" fill="#F48A9B" />
        </>
      );
    }

    case 'glumanda': {
      return (
        <>
          {/* Curving tail with glowing flame tip & flickering spark */}
          <g
            className="ea-anim-tail"
            style={{ transformBox: 'fill-box', transformOrigin: 'right bottom' }}
          >
            <path
              d="M-8 -9C-18 -9 -22 -17 -19 -26"
              stroke={GLU_ORANGE_DARK}
              strokeWidth="7.8"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M-8 -9C-18 -9 -22 -17 -19 -26"
              stroke={GLU_ORANGE}
              strokeWidth="4.6"
              strokeLinecap="round"
              fill="none"
            />
            {/* Glowing flame tip */}
            <path
              d="M-19 -24.5C-24.5 -27.2 -25.2 -34.2 -19.5 -39.2C-18.8 -35.8 -16.2 -34.2 -15.4 -31C-14.2 -27.5 -16 -25 -19 -24.5z"
              fill={GLU_FLAME_OUT}
              stroke={GLU_ORANGE_DARK}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M-19 -26.2C-22.4 -28 -22.8 -32.2 -19.4 -35.4C-18.8 -33 -16.8 -31.8 -16.6 -29.5C-16.4 -27.5 -17.4 -26.5 -19 -26.2z"
              fill={GLU_FLAME_MID}
            />
            <ellipse cx="-19" cy="-29" rx="1.6" ry="2.4" fill={GLU_FLAME_CORE} />
            <g
              className="ea-anim-horn-sparkle"
              style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
            >
              <path
                d="M-23.5 -39.5l0.9 2.1 2.1 0.9-2.1 0.9-0.9 2.1-0.9-2.1-2.1-0.9 2.1-0.9z"
                fill={GLU_FLAME_CORE}
                stroke={GLU_FLAME_OUT}
                strokeWidth="0.6"
              />
            </g>
          </g>
          {/* Left resting arm */}
          <path d="M-8 -21Q-14.5 -18 -13.5 -12.5" stroke={GLU_ORANGE_DARK} strokeWidth="6.4" strokeLinecap="round" fill="none" />
          <path d="M-8 -21Q-14.5 -18 -13.5 -12.5" stroke={GLU_ORANGE} strokeWidth="3.4" strokeLinecap="round" fill="none" />
          {/* Right waving arm */}
          <g
            className="ea-anim-wave"
            style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
          >
            <path d="M8 -21Q14.5 -24.5 16.5 -30" stroke={GLU_ORANGE_DARK} strokeWidth="6.4" strokeLinecap="round" fill="none" />
            <path d="M8 -21Q14.5 -24.5 16.5 -30" stroke={GLU_ORANGE} strokeWidth="3.4" strokeLinecap="round" fill="none" />
          </g>
          {/* Cute feet resting cleanly above pedestal */}
          <ellipse cx="-6.6" cy="-2.2" rx="5" ry="3.2" fill={GLU_ORANGE} stroke={GLU_ORANGE_DARK} strokeWidth="1.8" />
          <ellipse cx="6.6" cy="-2.2" rx="5" ry="3.2" fill={GLU_ORANGE} stroke={GLU_ORANGE_DARK} strokeWidth="1.8" />
          <path d="M-8.6 -1.5l1-1.5 1 1.5M-5.6 -1.5l1-1.5 1 1.5M5.6 -1.5l-1-1.5-1 1.5M8.6 -1.5l-1-1.5-1 1.5" stroke={WARM_INK} strokeWidth="0.8" fill="#FFFFFF" />
          {/* Cute bipedal orange body with cream belly patch */}
          <ellipse cx="0" cy="-14.2" rx="11.2" ry="11.5" fill={GLU_ORANGE} stroke={GLU_ORANGE_DARK} strokeWidth="2" />
          <ellipse cx="0" cy="-13" rx="6.8" ry="8.2" fill={GLU_CREAM} stroke={GLU_ORANGE_DARK} strokeWidth="1" />
          {/* Cheerful rounded head */}
          <circle cx="0" cy="-35.8" r="13.4" fill={GLU_ORANGE} stroke={GLU_ORANGE_DARK} strokeWidth="2.1" />
          <ellipse cx="-5" cy="-44.2" rx="4.6" ry="2" fill={GLU_ORANGE_HI} opacity="0.65" transform="rotate(-18 -5 -44.2)" />
          <ellipse cx="0" cy="-25" rx="6.8" ry="2" fill={GLU_CREAM} opacity="0.9" />
          {/* Rosy cheeks */}
          <ellipse cx="-9" cy="-31.4" rx="2.5" ry="1.6" fill={CHEEK_PINK} opacity="0.6" />
          <ellipse cx="9" cy="-31.4" rx="2.5" ry="1.6" fill={CHEEK_PINK} opacity="0.6" />
          {/* Blinking teal-dark glossy eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <ellipse cx="-5.6" cy="-36.8" rx="3.2" ry="3.8" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.1" />
            <ellipse cx="-5.1" cy="-36.4" rx="2.2" ry="2.9" fill={GLU_EYE_TEAL} />
            <ellipse cx="-5" cy="-36.2" rx="1.4" ry="2" fill={EYE_INK} />
            <circle cx="-4.3" cy="-37.8" r="0.95" fill="#FFFFFF" />
            <ellipse cx="5.6" cy="-36.8" rx="3.2" ry="3.8" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.1" />
            <ellipse cx="5.1" cy="-36.4" rx="2.2" ry="2.9" fill={GLU_EYE_TEAL} />
            <ellipse cx="5" cy="-36.2" rx="1.4" ry="2" fill={EYE_INK} />
            <circle cx="5.9" cy="-37.8" r="0.95" fill="#FFFFFF" />
          </g>
          {/* Nostrils & happy fanged smile */}
          <circle cx="-1.6" cy="-33.2" r="0.7" fill={WARM_INK} />
          <circle cx="1.6" cy="-33.2" r="0.7" fill={WARM_INK} />
          <path
            d="M-7.8 -30.8C-4.8 -24.2 4.8 -24.2 7.8 -30.8C4.2 -29.2 -4.2 -29.2 -7.8 -30.8z"
            fill="#9E2D35"
            stroke={WARM_INK}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M-3.6 -27.6c2-1.4 5.2-1.4 7.2 0-2.2 1.8-5 1.8-7.2 0z" fill="#F27E8C" />
          <path d="M-5.6 -30l1 2 1.3-1.5zM5.6 -30l-1 2-1.3-1.5z" fill="#FFFFFF" />
        </>
      );
    }

    case 'schiggy': {
      return (
        <>
          {/* Curly swirling sky-blue tail */}
          <g
            className="ea-anim-tail"
            style={{ transformBox: 'fill-box', transformOrigin: 'right bottom' }}
          >
            <path
              d="M-9.5 -9.5C-19 -9.5 -24 -16.5 -21.5 -23C-19.5 -27.5 -14.5 -26.5 -13.8 -22.2C-13.2 -19 -16 -17.5 -17.8 -19.2"
              stroke={SCHIG_BLUE_DARK}
              strokeWidth="6.8"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M-9.5 -9.5C-19 -9.5 -24 -16.5 -21.5 -23C-19.5 -27.5 -14.5 -26.5 -13.8 -22.2C-13.2 -19 -16 -17.5 -17.8 -19.2"
              stroke={SCHIG_BLUE}
              strokeWidth="3.8"
              strokeLinecap="round"
              fill="none"
            />
          </g>
          {/* Warm brown & cream turtle shell behind body */}
          <ellipse cx="0" cy="-15.5" rx="14.2" ry="12.5" fill={SCHIG_SHELL} stroke={SCHIG_SHELL_DARK} strokeWidth="2" />
          <ellipse cx="0" cy="-15.5" rx="12.6" ry="10.8" fill="none" stroke={SCHIG_BELLY} strokeWidth="2.4" />
          {/* Left resting arm */}
          <path d="M-8.5 -21Q-14.5 -17.5 -13.5 -12.5" stroke={SCHIG_BLUE_DARK} strokeWidth="6.4" strokeLinecap="round" fill="none" />
          <path d="M-8.5 -21Q-14.5 -17.5 -13.5 -12.5" stroke={SCHIG_BLUE} strokeWidth="3.4" strokeLinecap="round" fill="none" />
          {/* Right waving arm */}
          <g
            className="ea-anim-wave"
            style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
          >
            <path d="M8.5 -21Q14.5 -24.5 16.5 -29.8" stroke={SCHIG_BLUE_DARK} strokeWidth="6.4" strokeLinecap="round" fill="none" />
            <path d="M8.5 -21Q14.5 -24.5 16.5 -29.8" stroke={SCHIG_BLUE} strokeWidth="3.4" strokeLinecap="round" fill="none" />
          </g>
          {/* Little sky-blue feet resting cleanly at pedestal */}
          <ellipse cx="-6.6" cy="-2.2" rx="4.9" ry="3.2" fill={SCHIG_BLUE} stroke={SCHIG_BLUE_DARK} strokeWidth="1.8" />
          <ellipse cx="6.6" cy="-2.2" rx="4.9" ry="3.2" fill={SCHIG_BLUE} stroke={SCHIG_BLUE_DARK} strokeWidth="1.8" />
          {/* Segmented tan/cream belly plastron */}
          <ellipse cx="0" cy="-14.2" rx="9.8" ry="10.4" fill={SCHIG_BELLY} stroke={SCHIG_BELLY_DARK} strokeWidth="1.8" />
          <path d="M0 -24.2V-4.2M-9 -14.8H9M-7.5 -9.5H7.5" stroke={SCHIG_BELLY_DARK} strokeWidth="1.3" opacity="0.85" />
          {/* Big adorable sky-blue round turtle head */}
          <circle cx="0" cy="-35.2" r="13.2" fill={SCHIG_BLUE} stroke={SCHIG_BLUE_DARK} strokeWidth="2.1" />
          <ellipse cx="-5" cy="-43.6" rx="4.5" ry="2" fill={SCHIG_BLUE_HI} opacity="0.68" transform="rotate(-18 -5 -43.6)" />
          {/* Rosy cheeks */}
          <ellipse cx="-8.8" cy="-31" rx="2.5" ry="1.6" fill={CHEEK_PINK} opacity="0.6" />
          <ellipse cx="8.8" cy="-31" rx="2.5" ry="1.6" fill={CHEEK_PINK} opacity="0.6" />
          {/* Blinking warm-brown glossy eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <ellipse cx="-5.5" cy="-36.2" rx="3.2" ry="3.7" fill={SCHIG_EYE_BROWN} stroke={EYE_INK} strokeWidth="1.1" />
            <ellipse cx="-5.5" cy="-34.9" rx="2.2" ry="1.4" fill="#B5653B" opacity="0.6" />
            <ellipse cx="-5.1" cy="-36.4" rx="1.6" ry="2.2" fill={EYE_INK} />
            <circle cx="-4.3" cy="-37.8" r="1" fill="#FFFFFF" />
            <ellipse cx="5.5" cy="-36.2" rx="3.2" ry="3.7" fill={SCHIG_EYE_BROWN} stroke={EYE_INK} strokeWidth="1.1" />
            <ellipse cx="5.5" cy="-34.9" rx="2.2" ry="1.4" fill="#B5653B" opacity="0.6" />
            <ellipse cx="5.1" cy="-36.4" rx="1.6" ry="2.2" fill={EYE_INK} />
            <circle cx="5.9" cy="-37.8" r="1" fill="#FFFFFF" />
          </g>
          {/* Cute tiny nostrils & wide happy smile */}
          <circle cx="-1.5" cy="-32.5" r="0.6" fill={SCHIG_BLUE_DARK} />
          <circle cx="1.5" cy="-32.5" r="0.6" fill={SCHIG_BLUE_DARK} />
          <path
            d="M-7.6 -30.2C-4.4 -24 4.4 -24 7.6 -30.2C3.8 -28.6 -3.8 -28.6 -7.6 -30.2z"
            fill="#A63A4B"
            stroke={WARM_INK}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M-3.8 -27.2c2-1.4 5.6-1.4 7.6 0-2.2 1.8-5.4 1.8-7.6 0z" fill="#F48A9B" />
        </>
      );
    }

    case 'pikachu': {
      return (
        <>
          {/* Iconic zig-zag lightning-bolt tail */}
          <g
            className="ea-anim-tail"
            style={{ transformBox: 'fill-box', transformOrigin: 'right bottom' }}
          >
            <path
              d="M-7 -10L-15 -12.5L-13 -18.5L-22 -21.5L-18.5 -29.5L-26.5 -34L-21.5 -39.5L-11 -31.5L-14.5 -25L-8 -21.5L-10.5 -15L-5.5 -13z"
              fill={PIKA_YELLOW}
              stroke={PIKA_YELLOW_DARK}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M-7 -10L-15 -12.5L-13.5 -17L-8.8 -14.8L-5.5 -13z"
              fill={PIKA_TAIL_BROWN}
            />
          </g>
          {/* Tall pointed black-tipped ears with playful ear flap */}
          <g
            className="ea-anim-ear-l"
            style={{ transformBox: 'fill-box', transformOrigin: 'right center' }}
          >
            <path
              d="M-8.5 -38.5L-15.8 -54C-16.5 -55.4 -15 -56.4 -13.6 -55.4L-3.8 -44z"
              fill={PIKA_YELLOW}
              stroke={PIKA_YELLOW_DARK}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M-12.5 -47.2L-15.8 -54C-16.5 -55.4 -15 -56.4 -13.6 -55.4L-9.2 -50.2C-10.5 -49.5 -11.6 -48.5 -12.5 -47.2z"
              fill={EYE_INK}
            />
          </g>
          <g
            className="ea-anim-ear-r"
            style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
          >
            <path
              d="M8.5 -38.5L15.8 -54C16.5 -55.4 15 -56.4 13.6 -55.4L3.8 -44z"
              fill={PIKA_YELLOW}
              stroke={PIKA_YELLOW_DARK}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M12.5 -47.2L15.8 -54C16.5 -55.4 15 -56.4 13.6 -55.4L9.2 -50.2C10.5 -49.5 11.6 -48.5 12.5 -47.2z"
              fill={EYE_INK}
            />
          </g>
          {/* Cute little feet resting at pedestal */}
          <ellipse cx="-6.8" cy="-2.2" rx="4.9" ry="2.9" fill={PIKA_YELLOW} stroke={PIKA_YELLOW_DARK} strokeWidth="1.8" />
          <ellipse cx="6.8" cy="-2.2" rx="4.9" ry="2.9" fill={PIKA_YELLOW} stroke={PIKA_YELLOW_DARK} strokeWidth="1.8" />
          {/* Plump sunny-yellow body */}
          <ellipse cx="0" cy="-14.2" rx="12" ry="11.8" fill={PIKA_YELLOW} stroke={PIKA_YELLOW_DARK} strokeWidth="2" />
          {/* Cute stubby hugging arms */}
          <ellipse cx="-10.8" cy="-18.5" rx="3.4" ry="5" fill={PIKA_YELLOW} stroke={PIKA_YELLOW_DARK} strokeWidth="1.7" transform="rotate(28 -10.8 -18.5)" />
          <ellipse cx="10.8" cy="-18.5" rx="3.4" ry="5" fill={PIKA_YELLOW} stroke={PIKA_YELLOW_DARK} strokeWidth="1.7" transform="rotate(-28 10.8 -18.5)" />
          {/* Plump chubby yellow head */}
          <path
            d="M0 -45.5C8.6 -45.5 13.6 -40.2 13.6 -33C13.6 -30.2 14.8 -28.4 14.2 -25.8C13.2 -21.2 7.6 -19 0 -19C-7.6 -19 -13.2 -21.2 -14.2 -25.8C-14.8 -28.4 -13.6 -30.2 -13.6 -33C-13.6 -40.2 -8.6 -45.5 0 -45.5z"
            fill={PIKA_YELLOW}
            stroke={PIKA_YELLOW_DARK}
            strokeWidth="2.1"
          />
          <ellipse cx="-4.2" cy="-41" rx="4.4" ry="1.8" fill={PIKA_YELLOW_HI} opacity="0.7" transform="rotate(-14 -4.2 -41)" />
          {/* Vivid red electric cheek pouches */}
          <circle cx="-9.4" cy="-27.2" r="3.6" fill={PIKA_CHEEK_RED} stroke={PIKA_CHEEK_DARK} strokeWidth="1.1" />
          <circle cx="9.4" cy="-27.2" r="3.6" fill={PIKA_CHEEK_RED} stroke={PIKA_CHEEK_DARK} strokeWidth="1.1" />
          {/* Tiny golden electric spark beside cheek */}
          <g
            className="ea-anim-horn-sparkle"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <path
              d="M17.5 -31.8l0.9 2.2 2.2 0.9-2.2 0.9-0.9 2.2-0.9-2.2-2.2-0.9 2.2-0.9z"
              fill={GLU_FLAME_CORE}
              stroke="#E69D00"
              strokeWidth="0.65"
            />
          </g>
          {/* Blinking glossy dark eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="-5.8" cy="-34" r="3" fill={EYE_INK} />
            <circle cx="-4.8" cy="-35.1" r="1.15" fill="#FFFFFF" />
            <circle cx="5.8" cy="-34" r="3" fill={EYE_INK} />
            <circle cx="5" cy="-35.1" r="1.15" fill="#FFFFFF" />
          </g>
          {/* Tiny nose & sweet "w" smile */}
          <path d="M-1.2 -31.2h2.4L0 -29.8z" fill={EYE_INK} />
          <path d="M-2.6 -26.8C-1.7 -24.2 1.7 -24.2 2.6 -26.8z" fill="#F27E8C" stroke={WARM_INK} strokeWidth="1" />
          <path
            d="M-4.2 -28.2C-3.4 -26.2 -0.8 -26.2 0 -28C0.8 -26.2 3.4 -26.2 4.2 -28.2"
            stroke={WARM_INK}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      );
    }

    case 'evoli': {
      return (
        <>
          {/* Big fluffy caramel-brown tail with jagged cream tip */}
          <g
            className="ea-anim-tail"
            style={{ transformBox: 'fill-box', transformOrigin: 'right bottom' }}
          >
            <path
              d="M-6 -10C-18 -10 -24 -20 -20.5 -32.5C-18.8 -36.8 -13.5 -37.2 -11 -32.5C-8.5 -27.2 -9 -20 -5 -13.5z"
              fill={EVOLI_BROWN}
              stroke={EVOLI_BROWN_DARK}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M-20.5 -32.5C-18.8 -36.8 -13.5 -37.2 -11 -32.5L-13.2 -27.8L-15.6 -30L-17.8 -26.8L-20.4 -28.8z"
              fill={EVOLI_CREAM}
              stroke={EVOLI_CREAM_DARK}
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </g>
          {/* Tall pointed ears with dark-brown inner ears */}
          <g
            className="ea-anim-ear-l"
            style={{ transformBox: 'fill-box', transformOrigin: 'right center' }}
          >
            <path
              d="M-8.5 -39C-14.8 -44.2 -17.6 -51 -15.8 -54C-14 -55.5 -7.5 -51.5 -3.6 -43z"
              fill={EVOLI_BROWN}
              stroke={EVOLI_BROWN_DARK}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M-9.2 -41C-13.2 -45 -14.8 -49.5 -14 -51.4C-12.4 -51.2 -8.6 -48 -6 -43.2z"
              fill={EVOLI_EAR_IN}
            />
          </g>
          <g
            className="ea-anim-ear-r"
            style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
          >
            <path
              d="M8.5 -39C14.8 -44.2 17.6 -51 15.8 -54C14 -55.5 7.5 -51.5 3.6 -43z"
              fill={EVOLI_BROWN}
              stroke={EVOLI_BROWN_DARK}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M9.2 -41C13.2 -45 14.8 -49.5 14 -51.4C12.4 -51.2 8.6 -48 6 -43.2z"
              fill={EVOLI_EAR_IN}
            />
          </g>
          {/* Compact cute seated caramel-brown fox body */}
          <ellipse cx="0" cy="-12.5" rx="10.8" ry="10.5" fill={EVOLI_BROWN} stroke={EVOLI_BROWN_DARK} strokeWidth="2" />
          {/* Tiny cute paws resting cleanly at pedestal */}
          <ellipse cx="-6" cy="-2" rx="4.4" ry="2.8" fill={EVOLI_BROWN} stroke={EVOLI_BROWN_DARK} strokeWidth="1.7" />
          <ellipse cx="6" cy="-2" rx="4.4" ry="2.8" fill={EVOLI_BROWN} stroke={EVOLI_BROWN_DARK} strokeWidth="1.7" />
          {/* Super-fluffy cream neck ruff framing chest & chin */}
          <path
            d="M-13.5 -24.5C-18 -21 -16.8 -14.2 -10.8 -14.2C-9.6 -9.8 -3.6 -9.2 -1.2 -12C0 -9.5 2 -9.5 3.2 -12C5.6 -9.2 10.6 -9.8 11.4 -14.2C16.8 -14.2 18 -21 13.5 -24.5z"
            fill={EVOLI_CREAM}
            stroke={EVOLI_CREAM_DARK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Fluffy caramel forehead tuft */}
          <path
            d="M-4.8 -43.5C-4.2 -47.8 -1.6 -49.5 -0.2 -46.5C1 -49.8 3.6 -49 4.5 -45.5C6 -46.4 6.8 -44.8 6.2 -42.6"
            fill={EVOLI_BROWN}
            stroke={EVOLI_BROWN_DARK}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cute warm caramel-brown fox head */}
          <ellipse cx="0" cy="-33.2" rx="12.6" ry="11" fill={EVOLI_BROWN} stroke={EVOLI_BROWN_DARK} strokeWidth="2.1" />
          <ellipse cx="-4.2" cy="-40.4" rx="4" ry="1.6" fill={EVOLI_BROWN_HI} opacity="0.55" transform="rotate(-14 -4.2 -40.4)" />
          {/* Rosy cheeks */}
          <ellipse cx="-8.6" cy="-29.5" rx="2.4" ry="1.5" fill={CHEEK_PINK} opacity="0.58" />
          <ellipse cx="8.6" cy="-29.5" rx="2.4" ry="1.5" fill={CHEEK_PINK} opacity="0.58" />
          {/* Blinking warm glossy brown eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <ellipse cx="-5.4" cy="-34" rx="3.1" ry="3.7" fill={EVOLI_EYE_BROWN} stroke={EYE_INK} strokeWidth="1.1" />
            <ellipse cx="-5.4" cy="-32.6" rx="2.1" ry="1.3" fill="#A66538" opacity="0.65" />
            <ellipse cx="-5" cy="-34.2" rx="1.6" ry="2.2" fill={EYE_INK} />
            <circle cx="-4.2" cy="-35.6" r="1" fill="#FFFFFF" />
            <ellipse cx="5.4" cy="-34" rx="3.1" ry="3.7" fill={EVOLI_EYE_BROWN} stroke={EYE_INK} strokeWidth="1.1" />
            <ellipse cx="5.4" cy="-32.6" rx="2.1" ry="1.3" fill="#A66538" opacity="0.65" />
            <ellipse cx="5" cy="-34.2" rx="1.6" ry="2.2" fill={EYE_INK} />
            <circle cx="5.8" cy="-35.6" r="1" fill="#FFFFFF" />
          </g>
          {/* Little black button nose & joyful smile */}
          <ellipse cx="0" cy="-30.4" rx="1.6" ry="1.15" fill={EYE_INK} />
          <path d="M-3.5 -27.4C-1.8 -24.8 1.8 -24.8 3.5 -27.4" stroke={WARM_INK} strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M-1.9 -27C-1.2 -25.4 1.2 -25.4 1.9 -27z" fill="#F28290" />
        </>
      );
    }
  }
}
