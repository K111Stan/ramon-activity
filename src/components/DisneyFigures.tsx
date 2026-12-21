import type { FigureType } from '../types/game';

export type DisneyFigureType =
  | 'mickey'
  | 'minnie'
  | 'elsa'
  | 'olaf'
  | 'rapunzel'
  | 'simba'
  | 'stitch'
  | 'arielle';

const DISNEY_FIGURE_SET = new Set<string>([
  'mickey',
  'minnie',
  'elsa',
  'olaf',
  'rapunzel',
  'simba',
  'stitch',
  'arielle',
]);

export function isDisneyFigure(figure: FigureType): figure is DisneyFigureType {
  return DISNEY_FIGURE_SET.has(figure);
}

export const DISNEY_CROWN_OFFSETS: Record<DisneyFigureType, number> = {
  mickey: -64,
  minnie: -65,
  elsa: -60,
  olaf: -62,
  rapunzel: -59,
  simba: -58,
  stitch: -58,
  arielle: -60,
};

const WARM_INK = '#4A3F3A';
const EYE_INK = '#2C2A3A';
const CHEEK_PINK = '#FF9FA6';

const MOUSE_BLACK = '#29262E';
const MOUSE_BLACK_HI = '#47424F';
const MOUSE_SKIN = '#FCE0C8';
const MOUSE_SKIN_DARK = '#B5886A';

const ELSA_ICE = '#58B6E8';
const ELSA_ICE_LIGHT = '#B8EAFF';
const ELSA_ICE_DARK = '#2B78A6';
const ELSA_HAIR = '#F6EECC';
const ELSA_HAIR_DARK = '#9C9071';
const FAIR_SKIN = '#FDE5D6';
const FAIR_SKIN_DARK = '#A47D6D';

const OLAF_SNOW = '#FFFFFF';
const OLAF_SHADE = '#E3F2FB';
const OLAF_OUTLINE = '#698AA3';
const OLAF_TWIG = '#6E4C32';
const OLAF_CARROT = '#F97B22';
const OLAF_CARROT_DARK = '#B84A0E';

const RAPUNZEL_HAIR = '#F7CD4F';
const RAPUNZEL_HAIR_HI = '#FFE995';
const RAPUNZEL_HAIR_DARK = '#A47418';
const RAPUNZEL_PURPLE = '#9E68CE';
const RAPUNZEL_PURPLE_DARK = '#6A3F93';
const RAPUNZEL_PINK = '#EC78B5';

const SIMBA_GOLD = '#F6C14F';
const SIMBA_GOLD_DARK = '#8C4E14';
const SIMBA_CREAM = '#FFF3D3';
const SIMBA_NOSE = '#D86A74';
const SIMBA_NOSE_DARK = '#8C3842';

const STITCH_BLUE = '#3D82D6';
const STITCH_BLUE_DARK = '#1E4C8C';
const STITCH_LIGHT = '#92CEF7';
const STITCH_EAR_PINK = '#EE96B4';
const STITCH_NOSE = '#224B8B';

const ARIELLE_HAIR = '#DC2E3E';
const ARIELLE_HAIR_HI = '#F6646E';
const ARIELLE_HAIR_DARK = '#7F1924';
const ARIELLE_TEAL = '#2BA893';
const ARIELLE_TEAL_LIGHT = '#6FE0CB';
const ARIELLE_TEAL_DARK = '#146657';
const ARIELLE_SHELL = '#A361CC';
const ARIELLE_SHELL_DARK = '#68358C';

function renderDisneyAvatarArtwork(figure: DisneyFigureType) {
  switch (figure) {
    case 'mickey': {
      return (
        <>
          {/* Classic round black ears */}
          <circle cx="15" cy="16.5" r="10.8" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="1.8" />
          <ellipse cx="12.2" cy="12.4" rx="4.2" ry="2.2" fill={MOUSE_BLACK_HI} opacity="0.55" transform="rotate(-32 12.2 12.4)" />
          <circle cx="49" cy="16.5" r="10.8" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="1.8" />
          <ellipse cx="46.2" cy="12.4" rx="4.2" ry="2.2" fill={MOUSE_BLACK_HI} opacity="0.55" transform="rotate(-32 46.2 12.4)" />
          {/* Round black head */}
          <circle cx="32" cy="37" r="17.8" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="2" />
          <ellipse cx="26" cy="24.5" rx="6.2" ry="2.6" fill={MOUSE_BLACK_HI} opacity="0.4" transform="rotate(-12 26 24.5)" />
          {/* Iconic peach heart-shaped face mask */}
          <path
            d="M32 27.6c-3-4.6-9.8-5.4-12.5-0.8-2 3.4-1 7.6 0.6 9.8-3.8 1.4-4.8 6.4-2.2 10.6 3.2 5.2 9.4 7.6 14.1 7.6s10.9-2.4 14.1-7.6c2.6-4.2 1.6-9.2-2.2-10.6 1.6-2.2 2.6-6.4 0.6-9.8-2.7-4.6-9.5-3.8-12.5 0.8z"
            fill={MOUSE_SKIN}
            stroke={MOUSE_SKIN_DARK}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Rosy cheeks */}
          <ellipse cx="21.5" cy="40.2" rx="3.4" ry="2.2" fill={CHEEK_PINK} opacity="0.6" />
          <ellipse cx="42.5" cy="40.2" rx="3.4" ry="2.2" fill={CHEEK_PINK} opacity="0.6" />
          {/* Expressive oval eyes */}
          <ellipse cx="26.5" cy="32.8" rx="3.3" ry="5.1" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.4" />
          <ellipse cx="27.2" cy="33.8" rx="2.1" ry="3.2" fill={EYE_INK} />
          <circle cx="27.9" cy="32.2" r="1.05" fill="#FFFFFF" />
          <ellipse cx="37.5" cy="32.8" rx="3.3" ry="5.1" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.4" />
          <ellipse cx="36.8" cy="33.8" rx="2.1" ry="3.2" fill={EYE_INK} />
          <circle cx="37.5" cy="32.2" r="1.05" fill="#FFFFFF" />
          {/* Shiny black button nose */}
          <ellipse cx="32" cy="39.4" rx="4.4" ry="3.1" fill={MOUSE_BLACK} />
          <ellipse cx="30.6" cy="38.2" rx="1.6" ry="0.9" fill="#FFFFFF" opacity="0.5" transform="rotate(-14 30.6 38.2)" />
          {/* Cheerful wide smile */}
          <path d="M21.2 42.6c3.2 7.8 18.4 7.8 21.6 0-3.2 2.2-6.8 3.2-10.8 3.2s-7.6-1-10.8-3.2z" fill="#6F1F29" stroke={WARM_INK} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M26.8 46.8c2.6-2.4 7.8-2.4 10.4 0-2.8 1.9-7.6 1.9-10.4 0z" fill="#F27E8C" />
          <path d="M19.8 41.2q1.8 1.2 1.6 2.8M44.2 41.2q-1.8 1.2-1.6 2.8" stroke={WARM_INK} strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'minnie': {
      return (
        <>
          {/* Classic round black ears */}
          <circle cx="14.5" cy="19.5" r="10.4" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="1.8" />
          <ellipse cx="11.8" cy="15.6" rx="3.9" ry="2.1" fill={MOUSE_BLACK_HI} opacity="0.55" transform="rotate(-32 11.8 15.6)" />
          <circle cx="49.5" cy="19.5" r="10.4" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="1.8" />
          <ellipse cx="46.8" cy="15.6" rx="3.9" ry="2.1" fill={MOUSE_BLACK_HI} opacity="0.55" transform="rotate(-32 46.8 15.6)" />
          {/* Round black head */}
          <circle cx="32" cy="39" r="17.2" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="2" />
          {/* Big pink-red polka-dot hair bow */}
          <path
            d="M32 16.5C27 7.2 15.5 7.5 14.8 16.5c-0.6 7.4 8.2 10.5 17.2 4.2z"
            fill="#EB4682"
            stroke="#9B1F4F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M32 16.5c5-9.3 16.5-9 17.2 0 0.6 7.4-8.2 10.5-17.2 4.2z"
            fill="#EB4682"
            stroke="#9B1F4F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="20.8" cy="14" r="2.2" fill="#FFFFFF" opacity="0.92" />
          <circle cx="26.2" cy="18.2" r="1.7" fill="#FFFFFF" opacity="0.92" />
          <circle cx="19.5" cy="19.8" r="1.4" fill="#FFFFFF" opacity="0.92" />
          <circle cx="43.2" cy="14" r="2.2" fill="#FFFFFF" opacity="0.92" />
          <circle cx="37.8" cy="18.2" r="1.7" fill="#FFFFFF" opacity="0.92" />
          <circle cx="44.5" cy="19.8" r="1.4" fill="#FFFFFF" opacity="0.92" />
          <ellipse cx="32" cy="17.4" rx="4.4" ry="3.8" fill="#F572A1" stroke="#9B1F4F" strokeWidth="1.9" />
          <circle cx="30.8" cy="16.2" r="1.1" fill="#FFFFFF" opacity="0.65" />
          {/* Iconic peach heart-shaped face mask */}
          <path
            d="M32 29.8c-2.9-4.4-9.5-5.2-12.1-0.8-1.9 3.2-1 7.3 0.6 9.4-3.6 1.4-4.6 6.2-2.1 10.2 3.1 5 9.1 7.3 13.6 7.3s10.5-2.3 13.6-7.3c2.5-4 1.5-8.8-2.1-10.2 1.6-2.1 2.5-6.2 0.6-9.4-2.6-4.4-9.2-3.6-12.1 0.8z"
            fill={MOUSE_SKIN}
            stroke={MOUSE_SKIN_DARK}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Rosy cheeks */}
          <ellipse cx="21.5" cy="42.2" rx="3.5" ry="2.3" fill="#FF8FA8" opacity="0.68" />
          <ellipse cx="42.5" cy="42.2" rx="3.5" ry="2.3" fill="#FF8FA8" opacity="0.68" />
          {/* Cute eyelashes */}
          <path d="M23.5 31.8l-2.3-1.6M24.8 30.3l-1.2-2.2M40.5 31.8l2.3-1.6M39.2 30.3l1.2-2.2" stroke={MOUSE_BLACK} strokeWidth="1.6" strokeLinecap="round" />
          {/* Expressive oval eyes */}
          <ellipse cx="26.7" cy="34.8" rx="3.2" ry="4.9" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.4" />
          <ellipse cx="27.3" cy="35.8" rx="2" ry="3" fill={EYE_INK} />
          <circle cx="28" cy="34.3" r="1.05" fill="#FFFFFF" />
          <ellipse cx="37.3" cy="34.8" rx="3.2" ry="4.9" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.4" />
          <ellipse cx="36.7" cy="35.8" rx="2" ry="3" fill={EYE_INK} />
          <circle cx="37.4" cy="34.3" r="1.05" fill="#FFFFFF" />
          {/* Shiny black button nose */}
          <ellipse cx="32" cy="41.2" rx="4.2" ry="2.9" fill={MOUSE_BLACK} />
          <ellipse cx="30.6" cy="40.1" rx="1.5" ry="0.85" fill="#FFFFFF" opacity="0.5" transform="rotate(-14 30.6 40.1)" />
          {/* Sweet smile */}
          <path d="M22.8 44.6c2.6 6.2 15.8 6.2 18.4 0" stroke={WARM_INK} strokeWidth="2.1" strokeLinecap="round" fill="none" />
          <path d="M27.6 48.2c2.2-1.8 6.6-1.8 8.8 0-2.4 2.2-6.4 2.2-8.8 0z" fill="#F27E8C" opacity="0.9" />
          <path d="M21.4 43.2q1.8 1.2 1.6 2.8M42.6 43.2q-1.8 1.2-1.6 2.8" stroke={WARM_INK} strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'elsa': {
      return (
        <>
          {/* Soft icy blue background glow */}
          <circle cx="32" cy="31" r="27" fill="#CBEFFF" opacity="0.58" />
          <circle cx="32" cy="31" r="21" fill="#E6F8FF" opacity="0.72" />
          {/* Tiny background snowflake sparkle */}
          <path d="M10.5 16l0.9 2.1 2.1 0.9-2.1 0.9-0.9 2.1-0.9-2.1-2.1-0.9 2.1-0.9z" fill="#7DD3FC" stroke={ELSA_ICE_DARK} strokeWidth="0.6" />
          <circle cx="54" cy="18" r="2" fill="#FFFFFF" stroke={ELSA_ICE} strokeWidth="1" />
          {/* Back platinum hair & side-swept thick braid */}
          <path
            d="M17.5 28c0-11 6.5-18.5 14.5-18.5s14.5 7.5 14.5 18.5c0 8-3 15.5-5 20.5H22.5c-2-5-5-12.5-5-20.5z"
            fill={ELSA_HAIR}
            stroke={ELSA_HAIR_DARK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Side braid falling forward over right shoulder */}
          <g>
            <ellipse cx="43.5" cy="40" rx="5.2" ry="4.4" fill={ELSA_HAIR} stroke={ELSA_HAIR_DARK} strokeWidth="1.6" transform="rotate(-14 43.5 40)" />
            <ellipse cx="44.8" cy="45.8" rx="4.9" ry="4.1" fill={ELSA_HAIR} stroke={ELSA_HAIR_DARK} strokeWidth="1.6" transform="rotate(14 44.8 45.8)" />
            <ellipse cx="43.8" cy="51.6" rx="4.4" ry="3.7" fill={ELSA_HAIR} stroke={ELSA_HAIR_DARK} strokeWidth="1.6" transform="rotate(-10 43.8 51.6)" />
            <circle cx="46.2" cy="42.5" r="1.4" fill="#A5E3FF" />
            <circle cx="42.6" cy="49" r="1.2" fill="#FFFFFF" />
          </g>
          {/* Icy blue gown collar & shoulders */}
          <path
            d="M15.5 55.5c2-6.5 8.2-9 16.5-9s14.5 2.5 16.5 9v2H15.5z"
            fill={ELSA_ICE}
            stroke={ELSA_ICE_DARK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M21 48c4 3 18 3 22 0" stroke={ELSA_ICE_LIGHT} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M26 49.5l6 6 6-6" fill={ELSA_ICE_LIGHT} opacity="0.65" />
          {/* Neck */}
          <rect x="28" y="40.5" width="8" height="7.5" rx="3.2" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.4" />
          {/* Warm porcelain face */}
          <ellipse cx="32" cy="30.8" rx="13.4" ry="13.6" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.9" />
          {/* Swept platinum bangs */}
          <path
            d="M18.2 31.2c0.6-10.2 6.8-17.6 15.8-17.6 6.8 0 11.4 4.2 12.2 10.6-3.8-2.4-8.8-3.8-14-3.2-6 0.6-10.6 4.4-14 10.2z"
            fill={ELSA_HAIR}
            stroke={ELSA_HAIR_DARK}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M23 17.6c4.2-2.6 10.2-3 15-0.8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.72" fill="none" />
          {/* Snowflake hair jewel */}
          <path d="M39.5 16.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#E0F6FF" stroke={ELSA_ICE_DARK} strokeWidth="0.9" />
          {/* Rosy cheeks */}
          <ellipse cx="23.2" cy="35" rx="3.1" ry="2.1" fill={CHEEK_PINK} opacity="0.58" />
          <ellipse cx="40.8" cy="35" rx="3.1" ry="2.1" fill={CHEEK_PINK} opacity="0.58" />
          {/* Delicate arched brows */}
          <path d="M22.8 26.2q3-1.8 5.8-0.3M35.4 25.9q2.8-1.5 5.8 0.3" stroke={ELSA_HAIR_DARK} strokeWidth="1.5" strokeLinecap="round" fill="none" />
          {/* Sparkling sky-blue eyes with lashes */}
          <path d="M22.6 29.8l-1.8-1.4M41.4 29.8l1.8-1.4" stroke={WARM_INK} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="26.2" cy="31" r="3.4" fill="#4BA8DC" stroke={EYE_INK} strokeWidth="1.2" />
          <circle cx="26.2" cy="31" r="1.9" fill={EYE_INK} />
          <circle cx="27.4" cy="29.6" r="1.2" fill="#FFFFFF" />
          <circle cx="37.8" cy="31" r="3.4" fill="#4BA8DC" stroke={EYE_INK} strokeWidth="1.2" />
          <circle cx="37.8" cy="31" r="1.9" fill={EYE_INK} />
          <circle cx="39" cy="29.6" r="1.2" fill="#FFFFFF" />
          {/* Tiny nose & serene smile */}
          <path d="M31.7 34.4c0.6 0.9 0.9 1.3 0 1.6" stroke="#C59888" strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <path d="M27.6 38.4c2.4 2.4 6.4 2.4 8.8 0" stroke="#C76078" strokeWidth="1.9" strokeLinecap="round" fill="none" />
          {/* Tiny glistening snowflake accent at collar */}
          <path d="M32 50.5v5M29.5 53h5M30.2 51.2l3.6 3.6M33.8 51.2l-3.6 3.6" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
        </>
      );
    }

    case 'olaf': {
      return (
        <>
          {/* Three adorable brown twig hairs on top */}
          <path
            d="M29.5 17.5Q27 11 23.5 9.5M32 16.5V7.5M34.5 17.5Q37.5 11.5 41 10.5"
            stroke={OLAF_TWIG}
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          {/* Plump snow-white snowman face */}
          <path
            d="M32 15.8c9.2 0 14.5 5.4 14.5 13 0 4.6 3.6 7.8 3.6 13.8 0 7.8-7.4 13.6-18.1 13.6s-18.1-5.8-18.1-13.6c0-6 3.6-9.2 3.6-13.8 0-7.6 5.3-13 14.5-13z"
            fill={OLAF_SNOW}
            stroke={OLAF_OUTLINE}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Soft cool snow cheek shading */}
          <path d="M16.2 44.5c2.6 6.8 9.2 10 15.8 10s13.2-3.2 15.8-10c-4.2 3.8-9.8 5.2-15.8 5.2s-11.6-1.4-15.8-5.2z" fill={OLAF_SHADE} opacity="0.72" />
          {/* Happy expressive brown eyebrows */}
          <path d="M21 21.8q3.6-3.2 7.2-1M35.8 20.8q3.6-2.2 7.2 1" stroke={OLAF_TWIG} strokeWidth="2.3" strokeLinecap="round" fill="none" />
          {/* Big friendly glossy eyes */}
          <ellipse cx="25.6" cy="28.2" rx="4.4" ry="5" fill="#FFFFFF" stroke={OLAF_OUTLINE} strokeWidth="1.5" />
          <circle cx="26.4" cy="28.6" r="2.4" fill={EYE_INK} />
          <circle cx="27.4" cy="27.3" r="1.05" fill="#FFFFFF" />
          <ellipse cx="38.4" cy="28.2" rx="4.4" ry="5" fill="#FFFFFF" stroke={OLAF_OUTLINE} strokeWidth="1.5" />
          <circle cx="37.6" cy="28.6" r="2.4" fill={EYE_INK} />
          <circle cx="38.6" cy="27.3" r="1.05" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="20.4" cy="37.8" rx="3.8" ry="2.4" fill={CHEEK_PINK} opacity="0.58" />
          <ellipse cx="43.6" cy="37.8" rx="3.8" ry="2.4" fill={CHEEK_PINK} opacity="0.58" />
          {/* Big joyful goofy toothy smile */}
          <path
            d="M19.8 39.6c3.8 11.4 20.6 11.4 24.4 0-3.8 2.4-7.8 3.4-12.2 3.4s-8.4-1-12.2-3.4z"
            fill="#4F5869"
            stroke={OLAF_OUTLINE}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Iconic cute front buck tooth */}
          <rect x="27.2" y="42.4" width="9.6" height="5.2" rx="1.6" fill="#FFFFFF" stroke={OLAF_OUTLINE} strokeWidth="1.1" />
          {/* Plump bright orange carrot nose */}
          <path
            d="M30.5 31.8c-2.6 0.4-3.6 3.6-1.4 5.4 1.6 1.3 8.8 1.6 14.2 0.2 2.4-0.6 2.8-2.4 0.6-3.2-4.2-1.5-10.2-2.8-13.4-2.4z"
            fill={OLAF_CARROT}
            stroke={OLAF_CARROT_DARK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M34.2 33.4c-0.3 1.2-0.2 2.2 0.3 3M38.6 34.4c-0.2 0.9 0 1.7 0.4 2.3" stroke={OLAF_CARROT_DARK} strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
          <ellipse cx="32" cy="33.3" rx="2.4" ry="0.9" fill="#FFC285" opacity="0.65" />
        </>
      );
    }

    case 'rapunzel': {
      return (
        <>
          {/* Flowing golden-blonde hair backdrop */}
          <path
            d="M12.5 34c0-14 8.5-24.5 19.5-24.5S51.5 20 51.5 34c0 9.5-1.5 17.5-4.5 21H17c-3-3.5-4.5-11.5-4.5-21z"
            fill={RAPUNZEL_HAIR}
            stroke={RAPUNZEL_HAIR_DARK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Golden strand highlights */}
          <path d="M16 32c0-10 4.5-17.5 11-20M48 32c0-10-4.5-17.5-11-20M15.8 40c0.8 4.8 1.8 8.8 3.2 12M48.2 40c-0.8 4.8-1.8 8.8-3.2 12" stroke={RAPUNZEL_HAIR_HI} strokeWidth="2.4" strokeLinecap="round" opacity="0.72" fill="none" />
          {/* Purple princess collar & pink ribbon */}
          <path
            d="M16 55.5c2-6.2 8-8.8 16-8.8s14 2.6 16 8.8v2H16z"
            fill={RAPUNZEL_PURPLE}
            stroke={RAPUNZEL_PURPLE_DARK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M23 48.2l9 7.2 9-7.2" fill="#F4C2E0" opacity="0.88" />
          <path d="M26 50.5l12 3.6M38 50.5l-12 3.6" stroke={RAPUNZEL_PINK} strokeWidth="1.6" strokeLinecap="round" />
          {/* Neck */}
          <rect x="28" y="40.5" width="8" height="7.5" rx="3.2" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.4" />
          {/* Warm storybook face */}
          <ellipse cx="32" cy="31" rx="13.5" ry="13.8" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.9" />
          {/* Swept golden bangs */}
          <path
            d="M18.2 30.8c0.8-9.2 6.8-15.4 13.8-15.4 7.4 0 13.2 6.2 13.8 15.4-3.8-4-7.8-6.4-12.6-6.8-5.8-0.4-10.6 2-15 6.8z"
            fill={RAPUNZEL_HAIR}
            stroke={RAPUNZEL_HAIR_DARK}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Tiny colorful hair flowers */}
          <circle cx="19.5" cy="18.5" r="3.4" fill="#F472B6" stroke="#A82D6F" strokeWidth="1" />
          <circle cx="19.5" cy="18.5" r="1.3" fill="#FDE047" />
          <circle cx="43.5" cy="16.5" r="3.2" fill="#C084FC" stroke="#6E359B" strokeWidth="1" />
          <circle cx="43.5" cy="16.5" r="1.2" fill="#FFFDF5" />
          <circle cx="47.2" cy="36.2" r="2.8" fill="#FDE047" stroke="#B48112" strokeWidth="1" />
          <circle cx="47.2" cy="36.2" r="1.1" fill="#EC4899" />
          <circle cx="16.5" cy="40.5" r="2.6" fill="#A7F3D0" stroke="#1E825E" strokeWidth="1" />
          <circle cx="16.5" cy="40.5" r="1" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="22.8" cy="35.6" rx="3.4" ry="2.2" fill={CHEEK_PINK} opacity="0.65" />
          <ellipse cx="41.2" cy="35.6" rx="3.4" ry="2.2" fill={CHEEK_PINK} opacity="0.65" />
          {/* Friendly arched brows */}
          <path d="M22.8 26.5q3-1.8 5.6-0.2M35.6 26.3q2.6-1.6 5.6 0.2" stroke={RAPUNZEL_HAIR_DARK} strokeWidth="1.6" strokeLinecap="round" fill="none" />
          {/* Big sparkling green eyes */}
          <path d="M22.4 30.2l-1.9-1.4M41.6 30.2l1.9-1.4" stroke={WARM_INK} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="26" cy="31.5" r="3.6" fill="#4BA356" stroke={EYE_INK} strokeWidth="1.2" />
          <circle cx="26" cy="31.5" r="2" fill={EYE_INK} />
          <circle cx="27.2" cy="30" r="1.25" fill="#FFFFFF" />
          <circle cx="38" cy="31.5" r="3.6" fill="#4BA356" stroke={EYE_INK} strokeWidth="1.2" />
          <circle cx="38" cy="31.5" r="2" fill={EYE_INK} />
          <circle cx="39.2" cy="30" r="1.25" fill="#FFFFFF" />
          {/* Sweet smile */}
          <path d="M27.4 38.6c2.6 2.8 6.6 2.8 9.2 0" stroke="#C55D75" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'simba': {
      return (
        <>
          {/* Rounded cub ears with dark brown rims */}
          <circle cx="15.5" cy="18.5" r="8.4" fill={SIMBA_GOLD} stroke={SIMBA_GOLD_DARK} strokeWidth="2.4" />
          <path d="M8.6 14.5c2.2-4.6 8.4-5.8 12.2-2.6" stroke="#5E300C" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <circle cx="16.4" cy="19.4" r="4.6" fill="#F9C6A0" />
          <circle cx="48.5" cy="18.5" r="8.4" fill={SIMBA_GOLD} stroke={SIMBA_GOLD_DARK} strokeWidth="2.4" />
          <path d="M55.4 14.5c-2.2-4.6-8.4-5.8-12.2-2.6" stroke="#5E300C" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <circle cx="47.6" cy="19.4" r="4.6" fill="#F9C6A0" />
          {/* Cute golden cub head */}
          <ellipse cx="32" cy="34.5" rx="19.5" ry="17.2" fill={SIMBA_GOLD} stroke={SIMBA_GOLD_DARK} strokeWidth="2.3" />
          {/* Soft forehead shine */}
          <ellipse cx="26" cy="23.6" rx="6.2" ry="2.8" fill="#FFE8A3" opacity="0.58" transform="rotate(-14 26 23.6)" />
          {/* Tiny playful tuft on head */}
          <path
            d="M28 17.8c1-4.6 3.8-6.4 5-2.6 1.6-2.8 4.4-0.8 3.2 3.2"
            fill={SIMBA_GOLD}
            stroke={SIMBA_GOLD_DARK}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Warm cream muzzle */}
          <ellipse cx="32" cy="41.8" rx="10.2" ry="6.8" fill={SIMBA_CREAM} />
          {/* Rosy cheeks */}
          <ellipse cx="19.5" cy="39.2" rx="3.4" ry="2.4" fill={CHEEK_PINK} opacity="0.58" />
          <ellipse cx="44.5" cy="39.2" rx="3.4" ry="2.4" fill={CHEEK_PINK} opacity="0.58" />
          {/* Expressive amber-brown brows */}
          <path d="M20.2 26.2q4-2.8 8-0.6M35.8 25.6q4-2.2 8 0.6" stroke={SIMBA_GOLD_DARK} strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Big warm amber-brown eyes */}
          <circle cx="24.8" cy="32.4" r="4.2" fill="#B56822" stroke={EYE_INK} strokeWidth="1.4" />
          <circle cx="25.2" cy="32.2" r="2.4" fill={EYE_INK} />
          <circle cx="26.5" cy="30.6" r="1.3" fill="#FFFFFF" />
          <circle cx="39.2" cy="32.4" r="4.2" fill="#B56822" stroke={EYE_INK} strokeWidth="1.4" />
          <circle cx="38.8" cy="32.2" r="2.4" fill={EYE_INK} />
          <circle cx="40.1" cy="30.6" r="1.3" fill="#FFFFFF" />
          {/* Pink triangular nose */}
          <path
            d="M27.4 37.8c0-1.4 2-2.2 4.6-2.2s4.6 0.8 4.6 2.2c0 1.8-2.8 3.6-4.6 3.6s-4.6-1.8-4.6-3.6z"
            fill={SIMBA_NOSE}
            stroke={SIMBA_NOSE_DARK}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <ellipse cx="30.6" cy="37" rx="1.6" ry="0.7" fill="#FFFFFF" opacity="0.5" />
          {/* Joyful cub smile */}
          <path d="M32 41.4v1.8M26.2 43.8c1.8 2.4 4.2 2.4 5.8 0.2 1.6 2.2 4 2.2 5.8-0.2" stroke="#6E3912" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Delicate cub whiskers */}
          <path d="M17.2 40.4h-4.4M17.6 43.4l-4.2 1M46.8 40.4h4.4M46.4 43.4l4.2 1" stroke={SIMBA_GOLD_DARK} strokeWidth="1.3" strokeLinecap="round" opacity="0.58" />
        </>
      );
    }

    case 'stitch': {
      return (
        <>
          {/* Big wide floppy pink-lined notched ears */}
          <path
            d="M20 28C10 21 3 22 2.5 29c-0.3 4.6 3.2 7.2 5.8 7.5l-1.5 2.5c2.2 2.4 7.8 2.6 13.5-1.2z"
            fill={STITCH_BLUE}
            stroke={STITCH_BLUE_DARK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M18.6 30.2C11.5 25 6.4 25.8 6.2 29.8c-0.2 3.2 4.6 6.4 12 4.2z" fill={STITCH_EAR_PINK} />
          <path
            d="M44 28c10-7 17-6 17.5 1 0.3 4.6-3.2 7.2-5.8 7.5l1.5 2.5c-2.2 2.4-7.8 2.6-13.5-1.2z"
            fill={STITCH_BLUE}
            stroke={STITCH_BLUE_DARK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M45.4 30.2c7.1-5.2 12.2-4.4 12.4-0.4 0.2 3.2-4.6 6.4-12 4.2z" fill={STITCH_EAR_PINK} />
          {/* Cute lighter blue forehead tuft */}
          <path
            d="M27.6 16.5c1-4.8 3.6-6.2 4.8-2.4 1.6-3.2 4.4-1.2 3.4 2.8"
            fill={STITCH_LIGHT}
            stroke={STITCH_BLUE_DARK}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Plump bright blue alien head */}
          <ellipse cx="32" cy="34.5" rx="18" ry="17.2" fill={STITCH_BLUE} stroke={STITCH_BLUE_DARK} strokeWidth="2.3" />
          {/* Lighter sky-blue eye patches */}
          <ellipse cx="22.8" cy="31.5" rx="7.6" ry="8.2" fill={STITCH_LIGHT} transform="rotate(-18 22.8 31.5)" />
          <ellipse cx="41.2" cy="31.5" rx="7.6" ry="8.2" fill={STITCH_LIGHT} transform="rotate(18 41.2 31.5)" />
          {/* Soft lighter blue chin */}
          <ellipse cx="32" cy="46.2" rx="9.2" ry="4.6" fill={STITCH_LIGHT} opacity="0.45" />
          {/* Big shiny dark eyes */}
          <ellipse cx="22.6" cy="31.2" rx="4.4" ry="5.2" fill="#1C2236" transform="rotate(-14 22.6 31.2)" />
          <circle cx="24" cy="29.4" r="1.65" fill="#FFFFFF" />
          <circle cx="21.4" cy="33.2" r="0.85" fill="#FFFFFF" />
          <ellipse cx="41.4" cy="31.2" rx="4.4" ry="5.2" fill="#1C2236" transform="rotate(14 41.4 31.2)" />
          <circle cx="42.4" cy="29.4" r="1.65" fill="#FFFFFF" />
          <circle cx="39.8" cy="33.2" r="0.85" fill="#FFFFFF" />
          {/* Plump navy-blue nose */}
          <ellipse cx="32" cy="36.2" rx="5.2" ry="3.8" fill={STITCH_NOSE} stroke="#142F5C" strokeWidth="1.4" />
          <ellipse cx="30.2" cy="34.8" rx="1.8" ry="0.95" fill="#FFFFFF" opacity="0.38" transform="rotate(-12 30.2 34.8)" />
          {/* Wide cheeky toothy grin */}
          <path
            d="M19.4 42.2c4.4 8.2 20.8 8.2 25.2 0-4.2 1.8-8.2 2.5-12.6 2.5s-8.4-0.7-12.6-2.5z"
            fill="#661D39"
            stroke="#1A3B6B"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Cute white little grin teeth */}
          <path d="M23.5 43.4l1.4 2.4 2.2-1.8 2.2 1.8 2.7-1.4 2.7 1.4 2.2-1.8 2.2 1.8 1.4-2.4" fill="#FFFFFF" />
          <path d="M28.2 46.8c2-1.4 5.6-1.4 7.6 0-2 1.6-5.6 1.6-7.6 0z" fill="#EE7A9A" />
        </>
      );
    }

    case 'arielle': {
      return (
        <>
          {/* Voluminous flowing bright ruby-red hair backdrop */}
          <path
            d="M10.5 34c0-15.5 9.8-25 21.5-25s21.5 9.5 21.5 25c0 8.5-2 16-5.2 20.5H15.7C12.5 50 10.5 42.5 10.5 34z"
            fill={ARIELLE_HAIR}
            stroke={ARIELLE_HAIR_DARK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Hair shine curls */}
          <path d="M16 25c3-8 10-12.2 18-11.2M48 27c-1.8-5.5-5.5-9.5-10.5-11.5M14.5 40c1 4.8 2.5 8.5 4.2 11M49.5 40c-1 4.8-2.5 8.5-4.2 11" stroke={ARIELLE_HAIR_HI} strokeWidth="2.6" strokeLinecap="round" opacity="0.72" fill="none" />
          {/* Teal water shimmer shoulders hint + purple seashell collar */}
          <path d="M17.5 54c3.5-5.2 8.5-7 14.5-7s11 1.8 14.5 7v3.5h-29z" fill={ARIELLE_TEAL_LIGHT} opacity="0.45" />
          <path d="M28 40.5h8v8h-8z" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.3" />
          <ellipse cx="26.2" cy="52.6" rx="5.8" ry="4.4" fill={ARIELLE_SHELL} stroke={ARIELLE_SHELL_DARK} strokeWidth="1.6" transform="rotate(-14 26.2 52.6)" />
          <ellipse cx="37.8" cy="52.6" rx="5.8" ry="4.4" fill={ARIELLE_SHELL} stroke={ARIELLE_SHELL_DARK} strokeWidth="1.6" transform="rotate(14 37.8 52.6)" />
          <path d="M26.2 50v4.8M37.8 50v4.8" stroke="#D8B4F8" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
          {/* Warm peach face */}
          <ellipse cx="32" cy="31.5" rx="13.4" ry="13.6" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.9" />
          {/* Iconic dramatic swept ruby-red bangs */}
          <path
            d="M17.8 31.2C18 19.5 25.5 13 35.5 13.8c6.2 0.5 10.6 5.2 10.8 13.6-3.2-4.6-7.6-6.8-13.2-6-6 0.8-11 4.4-15.3 9.8z"
            fill={ARIELLE_HAIR}
            stroke={ARIELLE_HAIR_DARK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M24 18.8c4-3.2 9.5-3.8 14.5-1.4" stroke={ARIELLE_HAIR_HI} strokeWidth="2" strokeLinecap="round" opacity="0.82" fill="none" />
          {/* Cute golden starfish hair clip */}
          <path
            d="M42.8 15.8l1.2 2.8 3 0.3-2.3 2 0.7 3-2.6-1.6-2.6 1.6 0.7-3-2.3-2 3-0.3z"
            fill="#FCD34D"
            stroke="#B48112"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Rosy cheeks */}
          <ellipse cx="22.8" cy="36" rx="3.3" ry="2.2" fill={CHEEK_PINK} opacity="0.65" />
          <ellipse cx="41.2" cy="36" rx="3.3" ry="2.2" fill={CHEEK_PINK} opacity="0.65" />
          {/* Friendly brows & sparkling blue eyes */}
          <path d="M22.8 27q2.8-1.8 5.6-0.2M35.6 26.8q2.8-1.6 5.6 0.2" stroke={ARIELLE_HAIR_DARK} strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M22.4 30.6l-1.9-1.4M41.6 30.6l1.9-1.4" stroke={WARM_INK} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="26.2" cy="31.8" r="3.5" fill="#3B9AE1" stroke={EYE_INK} strokeWidth="1.2" />
          <circle cx="26.2" cy="31.8" r="1.9" fill={EYE_INK} />
          <circle cx="27.4" cy="30.3" r="1.2" fill="#FFFFFF" />
          <circle cx="37.8" cy="31.8" r="3.5" fill="#3B9AE1" stroke={EYE_INK} strokeWidth="1.2" />
          <circle cx="37.8" cy="31.8" r="1.9" fill={EYE_INK} />
          <circle cx="39" cy="30.3" r="1.2" fill="#FFFFFF" />
          {/* Happy joyful smile */}
          <path d="M27.4 38.8c2.4 3 6.8 3 9.2 0" stroke="#CC4B62" strokeWidth="2.1" strokeLinecap="round" fill="none" />
        </>
      );
    }
  }
}

export function DisneyFigureAvatar({
  figure,
  size = 44,
  className,
}: {
  figure: DisneyFigureType;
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
      {renderDisneyAvatarArtwork(figure)}
    </svg>
  );
}

export function DisneyBoardBody({ figure }: { figure: DisneyFigureType }) {
  switch (figure) {
    case 'mickey': {
      return (
        <>
          {/* Left arm resting with white glove */}
          <path d="M-8 -22Q-15 -19 -15 -13" stroke={MOUSE_BLACK} strokeWidth="4.4" strokeLinecap="round" fill="none" />
          <circle cx="-15.5" cy="-12.5" r="3.8" fill="#FFFFFF" stroke={WARM_INK} strokeWidth="1.5" />
          {/* Right waving arm with white cartoon glove */}
          <g
            className="ea-anim-wave"
            style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
          >
            <path d="M8 -22Q15 -26 17 -32" stroke={MOUSE_BLACK} strokeWidth="4.4" strokeLinecap="round" fill="none" />
            <circle cx="17.5" cy="-32.5" r="4.1" fill="#FFFFFF" stroke={WARM_INK} strokeWidth="1.5" />
            <circle cx="14.6" cy="-31.5" r="1.8" fill="#FFFFFF" stroke={WARM_INK} strokeWidth="1.2" />
          </g>
          {/* Legs & big yellow shoes */}
          <path d="M-4.5 -10L-5.5 -3M4.5 -10L5.5 -3" stroke={MOUSE_BLACK} strokeWidth="4.6" strokeLinecap="round" />
          <ellipse cx="-7.5" cy="-2" rx="6.2" ry="3.4" fill="#FCD34D" stroke="#9E6E14" strokeWidth="1.8" />
          <ellipse cx="7.5" cy="-2" rx="6.2" ry="3.4" fill="#FCD34D" stroke="#9E6E14" strokeWidth="1.8" />
          <ellipse cx="-8.8" cy="-3" rx="2.1" ry="0.9" fill="#FFF7CC" opacity="0.7" />
          <ellipse cx="6.2" cy="-3" rx="2.1" ry="0.9" fill="#FFF7CC" opacity="0.7" />
          {/* Black torso & red shorts with two yellow buttons */}
          <ellipse cx="0" cy="-19.5" rx="9.2" ry="10.2" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="1.8" />
          <path
            d="M-9.6 -17.5H9.6c0.8 6.4-2.8 9.2-9.6 9.2s-10.4-2.8-9.6-9.2z"
            fill="#E33B3B"
            stroke="#941D1D"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <ellipse cx="-3.6" cy="-14.4" rx="2.1" ry="2.8" fill="#FCD34D" stroke="#9E6E14" strokeWidth="1.1" />
          <ellipse cx="3.6" cy="-14.4" rx="2.1" ry="2.8" fill="#FCD34D" stroke="#9E6E14" strokeWidth="1.1" />
          {/* Flapping round ears */}
          <g
            className="ea-anim-ear-l"
            style={{ transformBox: 'fill-box', transformOrigin: 'right center' }}
          >
            <circle cx="-11.8" cy="-49.5" r="8.2" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="1.7" />
          </g>
          <g
            className="ea-anim-ear-r"
            style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
          >
            <circle cx="11.8" cy="-49.5" r="8.2" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="1.7" />
          </g>
          {/* Head */}
          <circle cx="0" cy="-36.5" r="12.6" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="1.8" />
          {/* Peach face mask */}
          <path
            d="M0 -42.5c-2.2-3.2-6.8-3.8-8.8-0.6-1.4 2.3-0.7 5.4 0.4 6.8-2.6 1-3.3 4.5-1.5 7.4 2.2 3.6 6.6 5.2 9.9 5.2s7.7-1.6 9.9-5.2c1.8-2.9 1.1-6.4-1.5-7.4 1.1-1.4 1.8-4.5 0.4-6.8-2-3.2-6.6-2.6-8.8 0.6z"
            fill={MOUSE_SKIN}
            stroke={MOUSE_SKIN_DARK}
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <ellipse cx="-7.2" cy="-34" rx="2.3" ry="1.6" fill={CHEEK_PINK} opacity="0.6" />
          <ellipse cx="7.2" cy="-34" rx="2.3" ry="1.6" fill={CHEEK_PINK} opacity="0.6" />
          {/* Blinking eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <ellipse cx="-3.6" cy="-38.8" rx="2.3" ry="3.6" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.1" />
            <ellipse cx="-3.2" cy="-38.1" rx="1.4" ry="2.2" fill={EYE_INK} />
            <circle cx="-2.7" cy="-39.2" r="0.7" fill="#FFFFFF" />
            <ellipse cx="3.6" cy="-38.8" rx="2.3" ry="3.6" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.1" />
            <ellipse cx="3.2" cy="-38.1" rx="1.4" ry="2.2" fill={EYE_INK} />
            <circle cx="3.7" cy="-39.2" r="0.7" fill="#FFFFFF" />
          </g>
          {/* Nose & happy smile */}
          <ellipse cx="0" cy="-34.4" rx="3" ry="2.1" fill={MOUSE_BLACK} />
          <path d="M-6.4 -31.8c2.2 4.8 10.6 4.8 12.8 0" stroke={WARM_INK} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'minnie': {
      return (
        <>
          {/* Left arm resting with white glove */}
          <path d="M-8 -22Q-15 -19 -15 -13" stroke={MOUSE_BLACK} strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <circle cx="-15.5" cy="-12.5" r="3.6" fill="#FFFFFF" stroke={WARM_INK} strokeWidth="1.4" />
          {/* Right waving arm with white glove */}
          <g
            className="ea-anim-wave"
            style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
          >
            <path d="M8 -22Q15 -26 17 -32" stroke={MOUSE_BLACK} strokeWidth="4.2" strokeLinecap="round" fill="none" />
            <circle cx="17.5" cy="-32.5" r="4" fill="#FFFFFF" stroke={WARM_INK} strokeWidth="1.4" />
            <circle cx="14.7" cy="-31.5" r="1.7" fill="#FFFFFF" stroke={WARM_INK} strokeWidth="1.2" />
          </g>
          {/* Black slim legs & yellow shoes with pink bows */}
          <path d="M-4.2 -9L-5 -3M4.2 -9L5 -3" stroke={MOUSE_BLACK} strokeWidth="4.2" strokeLinecap="round" />
          <ellipse cx="-7" cy="-2" rx="5.8" ry="3.2" fill="#FCD34D" stroke="#9E6E14" strokeWidth="1.7" />
          <ellipse cx="7" cy="-2" rx="5.8" ry="3.2" fill="#FCD34D" stroke="#9E6E14" strokeWidth="1.7" />
          <circle cx="-7.6" cy="-4.6" r="1.7" fill="#EB4682" stroke="#9B1F4F" strokeWidth="0.9" />
          <circle cx="7.6" cy="-4.6" r="1.7" fill="#EB4682" stroke="#9B1F4F" strokeWidth="0.9" />
          {/* Pink polka-dot dress */}
          <path
            d="M-6.8 -25.5H6.8L14.2 -9.5c-4.5 2.4-23.9 2.4-28.4 0z"
            fill="#EB4682"
            stroke="#9B1F4F"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="-5.5" cy="-14.5" r="1.7" fill="#FFFFFF" opacity="0.92" />
          <circle cx="0.6" cy="-18.5" r="1.6" fill="#FFFFFF" opacity="0.92" />
          <circle cx="6.2" cy="-13.8" r="1.7" fill="#FFFFFF" opacity="0.92" />
          <circle cx="0" cy="-11.4" r="1.4" fill="#FFFFFF" opacity="0.92" />
          {/* Flapping ears */}
          <g
            className="ea-anim-ear-l"
            style={{ transformBox: 'fill-box', transformOrigin: 'right center' }}
          >
            <circle cx="-11.5" cy="-48.5" r="7.8" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="1.7" />
          </g>
          <g
            className="ea-anim-ear-r"
            style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
          >
            <circle cx="11.5" cy="-48.5" r="7.8" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="1.7" />
          </g>
          {/* Head */}
          <circle cx="0" cy="-36.5" r="12.4" fill={MOUSE_BLACK} stroke="#19171D" strokeWidth="1.8" />
          {/* Big pink polka-dot bow */}
          <path d="M0 -50.2C-3.5 -56.6 -11.5 -56.4 -12 -50.2c-0.4 5.2 5.8 7.2 12 2.8z" fill="#EB4682" stroke="#9B1F4F" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M0 -50.2C3.5 -56.6 11.5 -56.4 12 -50.2c0.4 5.2 -5.8 7.2 -12 2.8z" fill="#EB4682" stroke="#9B1F4F" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="-7.2" cy="-51.4" r="1.4" fill="#FFFFFF" />
          <circle cx="-4.2" cy="-48.8" r="1" fill="#FFFFFF" />
          <circle cx="7.2" cy="-51.4" r="1.4" fill="#FFFFFF" />
          <circle cx="4.2" cy="-48.8" r="1" fill="#FFFFFF" />
          <ellipse cx="0" cy="-49.5" rx="3.1" ry="2.6" fill="#F572A1" stroke="#9B1F4F" strokeWidth="1.4" />
          {/* Peach face mask */}
          <path
            d="M0 -42.2c-2.1-3.1-6.6-3.7-8.6-0.5-1.4 2.2-0.7 5.2 0.4 6.6-2.5 1-3.2 4.4-1.4 7.2 2.1 3.5 6.4 5 9.6 5s7.5-1.5 9.6-5c1.8-2.8 1.1-6.2-1.4-7.2 1.1-1.4 1.8-4.4 0.4-6.6-2-3.2-6.5-2.6-8.6 0.5z"
            fill={MOUSE_SKIN}
            stroke={MOUSE_SKIN_DARK}
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <ellipse cx="-7" cy="-34" rx="2.4" ry="1.6" fill="#FF8FA8" opacity="0.65" />
          <ellipse cx="7" cy="-34" rx="2.4" ry="1.6" fill="#FF8FA8" opacity="0.65" />
          {/* Blink eyes with eyelashes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <path d="M-6 -40.8l-1.8-1.2M6 -40.8l1.8-1.2" stroke={MOUSE_BLACK} strokeWidth="1.3" strokeLinecap="round" />
            <ellipse cx="-3.5" cy="-38.5" rx="2.2" ry="3.4" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.1" />
            <ellipse cx="-3.1" cy="-37.8" rx="1.3" ry="2.1" fill={EYE_INK} />
            <circle cx="-2.6" cy="-38.9" r="0.65" fill="#FFFFFF" />
            <ellipse cx="3.5" cy="-38.5" rx="2.2" ry="3.4" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.1" />
            <ellipse cx="3.1" cy="-37.8" rx="1.3" ry="2.1" fill={EYE_INK} />
            <circle cx="3.6" cy="-38.9" r="0.65" fill="#FFFFFF" />
          </g>
          <ellipse cx="0" cy="-34.4" rx="2.8" ry="2" fill={MOUSE_BLACK} />
          <path d="M-5.8 -31.8c2 4.2 9.6 4.2 11.6 0" stroke={WARM_INK} strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'elsa': {
      return (
        <>
          {/* Flowing translucent ice cloak */}
          <g
            className="ea-anim-cape"
            style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}
          >
            <path
              d="M-8 -27L-19 -1c6 2.6 12.5 3 19 3s13-0.4 19-3L8 -27z"
              fill={ELSA_ICE_LIGHT}
              stroke={ELSA_ICE}
              strokeWidth="1.5"
              opacity="0.72"
              strokeLinejoin="round"
            />
            <circle cx="-11" cy="-9" r="1.4" fill="#FFFFFF" opacity="0.88" />
            <circle cx="11.5" cy="-12" r="1.6" fill="#FFFFFF" opacity="0.88" />
            <circle cx="14" cy="-5" r="1.2" fill="#FFFFFF" opacity="0.85" />
          </g>
          {/* Sparkling ice-blue gown */}
          <path
            d="M-7.6 -27.5H7.6L13.5 -1.4c-4.5 2-9 2.6-13.5 2.6S-9 0.6-13.5 -1.4z"
            fill={ELSA_ICE}
            stroke={ELSA_ICE_DARK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M-3.4 -24H3.4L5.6 0.8H-5.6z" fill={ELSA_ICE_LIGHT} opacity="0.52" />
          <path d="M-6.5 -18.5c3.5 1.8 9.5 1.8 13 0" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" fill="none" />
          {/* Left arm */}
          <path d="M-7.5 -24Q-13 -19 -12 -14" stroke={FAIR_SKIN_DARK} strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <path d="M-7.5 -24Q-13 -19 -12 -14" stroke={ELSA_ICE_LIGHT} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="-12.2" cy="-13.6" r="2.2" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.1" />
          {/* Right arm casting twinkling ice sparkle */}
          <path d="M7.5 -24Q13 -25 15.5 -28.5" stroke={FAIR_SKIN_DARK} strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <path d="M7.5 -24Q13 -25 15.5 -28.5" stroke={ELSA_ICE_LIGHT} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="15.8" cy="-29" r="2.2" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.1" />
          {/* Twinkling ice crystal snowflake */}
          <g
            className="ea-anim-horn-sparkle"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <path d="M17.5 -38l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#E0F6FF" stroke={ELSA_ICE_DARK} strokeWidth="0.7" />
            <circle cx="-14.5" cy="-42" r="1.6" fill="#FFFFFF" stroke={ELSA_ICE} strokeWidth="0.8" />
          </g>
          {/* Head & platinum hair */}
          <ellipse cx="0" cy="-39.5" rx="11.2" ry="12.2" fill={ELSA_HAIR} stroke={ELSA_HAIR_DARK} strokeWidth="1.6" />
          {/* Side platinum braid draped forward over shoulder */}
          <ellipse cx="8.8" cy="-31" rx="3.4" ry="2.9" fill={ELSA_HAIR} stroke={ELSA_HAIR_DARK} strokeWidth="1.3" transform="rotate(-14 8.8 -31)" />
          <ellipse cx="9.6" cy="-26.5" rx="3.1" ry="2.7" fill={ELSA_HAIR} stroke={ELSA_HAIR_DARK} strokeWidth="1.3" transform="rotate(12 9.6 -26.5)" />
          <ellipse cx="8.8" cy="-22.2" rx="2.7" ry="2.3" fill={ELSA_HAIR} stroke={ELSA_HAIR_DARK} strokeWidth="1.3" />
          <circle cx="10.4" cy="-29" r="1" fill="#A5E3FF" />
          {/* Porcelain face */}
          <ellipse cx="0" cy="-38" rx="9.8" ry="10.4" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.7" />
          {/* Swept platinum bangs */}
          <path
            d="M-10 -38.6c0.5-7.6 5.2-13.2 12-13.2 4.8 0 8.2 3.2 8.8 7.8-2.8-1.8-6.4-2.8-10.2-2.4-4.4 0.5-7.8 3.2-10.6 7.8z"
            fill={ELSA_HAIR}
            stroke={ELSA_HAIR_DARK}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <ellipse cx="-6.2" cy="-35.2" rx="2.2" ry="1.5" fill={CHEEK_PINK} opacity="0.58" />
          <ellipse cx="6.2" cy="-35.2" rx="2.2" ry="1.5" fill={CHEEK_PINK} opacity="0.58" />
          {/* Sparkling blue blink eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="-4" cy="-38.5" r="2.4" fill="#4BA8DC" stroke={EYE_INK} strokeWidth="0.9" />
            <circle cx="-4" cy="-38.5" r="1.3" fill={EYE_INK} />
            <circle cx="-3.1" cy="-39.4" r="0.85" fill="#FFFFFF" />
            <circle cx="4" cy="-38.5" r="2.4" fill="#4BA8DC" stroke={EYE_INK} strokeWidth="0.9" />
            <circle cx="4" cy="-38.5" r="1.3" fill={EYE_INK} />
            <circle cx="4.9" cy="-39.4" r="0.85" fill="#FFFFFF" />
          </g>
          <path d="M-3.2 -32.8c1.8 1.8 4.6 1.8 6.4 0" stroke="#C76078" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'olaf': {
      return (
        <>
          {/* Left twig arm */}
          <path d="M-8 -22L-16.5 -17M-16.5 -17L-20 -18.8M-16.5 -17L-18.8 -13.4" stroke={OLAF_TWIG} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          {/* Right waving twig arm */}
          <g
            className="ea-anim-wave"
            style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
          >
            <path d="M8 -22L16.5 -28.5M16.5 -28.5L20 -31M16.5 -28.5L19.8 -26.5M16.5 -28.5L16.8 -32.2" stroke={OLAF_TWIG} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </g>
          {/* Snowball feet resting on pedestal */}
          <ellipse cx="-6.8" cy="-2" rx="4.6" ry="3" fill={OLAF_SNOW} stroke={OLAF_OUTLINE} strokeWidth="1.8" />
          <ellipse cx="6.8" cy="-2" rx="4.6" ry="3" fill={OLAF_SNOW} stroke={OLAF_OUTLINE} strokeWidth="1.8" />
          {/* Lower round snowball */}
          <ellipse cx="0" cy="-10.8" rx="11.6" ry="9.2" fill={OLAF_SNOW} stroke={OLAF_OUTLINE} strokeWidth="1.9" />
          <circle cx="0" cy="-12.5" r="2.1" fill={EYE_INK} />
          <circle cx="0" cy="-6.8" r="2.1" fill={EYE_INK} />
          {/* Middle snowball */}
          <ellipse cx="0" cy="-22.2" rx="8.6" ry="7.2" fill={OLAF_SNOW} stroke={OLAF_OUTLINE} strokeWidth="1.9" />
          <circle cx="0" cy="-21.8" r="1.9" fill={EYE_INK} />
          {/* Twig hair on top */}
          <path d="M-2 -48.5Q-4 -53 -6.5 -54M0 -49V-55M2 -48.5Q4.2 -53 6.8 -53.5" stroke={OLAF_TWIG} strokeWidth="2.3" strokeLinecap="round" fill="none" />
          {/* Olaf head */}
          <path
            d="M0 -49.2c6.8 0 10.6 3.8 10.6 9.4 0 3.2 2.4 5.5 2.4 9.2 0 5.4-5.4 9-13 9s-13-3.6-13-9c0-3.7 2.4-6 2.4-9.2 0-5.6 3.8-9.4 10.6-9.4z"
            fill={OLAF_SNOW}
            stroke={OLAF_OUTLINE}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Brows & rosy cheeks */}
          <path d="M-7 -44.2q2.4-2 4.8-0.6M2.2 -44.8q2.4-1.4 4.8 0.6" stroke={OLAF_TWIG} strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <ellipse cx="-8.2" cy="-34" rx="2.6" ry="1.7" fill={CHEEK_PINK} opacity="0.58" />
          <ellipse cx="8.2" cy="-34" rx="2.6" ry="1.7" fill={CHEEK_PINK} opacity="0.58" />
          {/* Blinking eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <ellipse cx="-4.2" cy="-39.8" rx="3" ry="3.5" fill="#FFFFFF" stroke={OLAF_OUTLINE} strokeWidth="1.2" />
            <circle cx="-3.6" cy="-39.5" r="1.7" fill={EYE_INK} />
            <circle cx="-2.9" cy="-40.4" r="0.7" fill="#FFFFFF" />
            <ellipse cx="4.2" cy="-39.8" rx="3" ry="3.5" fill="#FFFFFF" stroke={OLAF_OUTLINE} strokeWidth="1.2" />
            <circle cx="3.6" cy="-39.5" r="1.7" fill={EYE_INK} />
            <circle cx="4.3" cy="-40.4" r="0.7" fill="#FFFFFF" />
          </g>
          {/* Goofy toothy smile */}
          <path d="M-8.4 -32.4c2.8 7.6 14 7.6 16.8 0-2.8 1.6-5.6 2.2-8.4 2.2s-5.6-0.6-8.4-2.2z" fill="#4F5869" stroke={OLAF_OUTLINE} strokeWidth="1.3" strokeLinejoin="round" />
          <rect x="-3.2" y="-30.4" width="6.4" height="3.6" rx="1.1" fill="#FFFFFF" stroke={OLAF_OUTLINE} strokeWidth="0.9" />
          {/* Bright orange carrot nose */}
          <path
            d="M-1 -37.2c-2 0.3-2.6 2.6-1 3.8 1.2 1 6.4 1.2 10.4 0.1 1.7-0.5 2-1.8 0.4-2.4-3-1-7.4-1.8-9.8-1.5z"
            fill={OLAF_CARROT}
            stroke={OLAF_CARROT_DARK}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </>
      );
    }

    case 'rapunzel': {
      return (
        <>
          {/* Long flowing golden hair with flowers swaying behind */}
          <g
            className="ea-anim-cape"
            style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}
          >
            <path
              d="M-11 -44c-6 10-8 25-7.5 41.5 3.6 1.5 6.8 1 9-1.5L-8 -30z"
              fill={RAPUNZEL_HAIR}
              stroke={RAPUNZEL_HAIR_DARK}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M11 -44c6 10 8 25 7.5 41.5-3.6 1.5-6.8 1-9-1.5L8 -30z"
              fill={RAPUNZEL_HAIR}
              stroke={RAPUNZEL_HAIR_DARK}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <circle cx="-14.2" cy="-22" r="2.6" fill="#F472B6" stroke="#A82D6F" strokeWidth="0.8" />
            <circle cx="-14.2" cy="-22" r="1" fill="#FDE047" />
            <circle cx="-15" cy="-9" r="2.4" fill="#FDE047" stroke="#B48112" strokeWidth="0.8" />
            <circle cx="14.2" cy="-16" r="2.5" fill="#C084FC" stroke="#6E359B" strokeWidth="0.8" />
            <circle cx="14.2" cy="-16" r="1" fill="#FFFFFF" />
            <circle cx="13.8" cy="-5" r="2.2" fill="#A7F3D0" stroke="#1E825E" strokeWidth="0.8" />
          </g>
          {/* Lilac-purple princess gown */}
          <path
            d="M-8 -27H8L13.5 -1.2c-4.5 2-9 2.4-13.5 2.4S-9 0.8-13.5 -1.2z"
            fill={RAPUNZEL_PURPLE}
            stroke={RAPUNZEL_PURPLE_DARK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M-3.5 -16L3.5 -16L5.8 0.8H-5.8z" fill="#D5B6F4" opacity="0.62" />
          {/* Pink ribbon bodice lacing */}
          <path d="M-4.6 -25L4.6 -25L3.4 -16.5L-3.4 -16.5z" fill="#F4C2E0" stroke={RAPUNZEL_PURPLE_DARK} strokeWidth="1.2" />
          <path d="M-3.4 -23.5l6.8 2.4M3.4 -23.5l-6.8 2.4M-2.8 -19.5l5.6 1.8" stroke={RAPUNZEL_PINK} strokeWidth="1.3" strokeLinecap="round" />
          {/* Little hands peeking from puffy sleeves */}
          <ellipse cx="-9.8" cy="-23.5" rx="3.8" ry="3.2" fill="#C084FC" stroke={RAPUNZEL_PURPLE_DARK} strokeWidth="1.4" />
          <circle cx="-11.8" cy="-15.2" r="2.3" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.2" />
          <ellipse cx="9.8" cy="-23.5" rx="3.8" ry="3.2" fill="#C084FC" stroke={RAPUNZEL_PURPLE_DARK} strokeWidth="1.4" />
          <circle cx="11.8" cy="-15.2" r="2.3" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.2" />
          {/* Head & golden hair crown */}
          <ellipse cx="0" cy="-39" rx="12" ry="12.6" fill={RAPUNZEL_HAIR} stroke={RAPUNZEL_HAIR_DARK} strokeWidth="1.7" />
          <ellipse cx="0" cy="-37.5" rx="10" ry="10.4" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.7" />
          {/* Swept golden bangs */}
          <path
            d="M-10.2 -38.5c0.6-6.8 5.2-11.2 10.2-11.2 5.4 0 9.8 4.4 10.2 11.2-2.8-3-5.8-4.8-9.2-5-4.4-0.3-8 1.5-11.2 5z"
            fill={RAPUNZEL_HAIR}
            stroke={RAPUNZEL_HAIR_DARK}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="-8.5" cy="-46.5" r="2.5" fill="#F472B6" stroke="#A82D6F" strokeWidth="0.9" />
          <circle cx="-8.5" cy="-46.5" r="0.95" fill="#FDE047" />
          <circle cx="8" cy="-47.5" r="2.3" fill="#C084FC" stroke="#6E359B" strokeWidth="0.9" />
          <circle cx="8" cy="-47.5" r="0.9" fill="#FFFFFF" />
          <ellipse cx="-6.2" cy="-34.4" rx="2.3" ry="1.5" fill={CHEEK_PINK} opacity="0.65" />
          <ellipse cx="6.2" cy="-34.4" rx="2.3" ry="1.5" fill={CHEEK_PINK} opacity="0.65" />
          {/* Sparkling green blink eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="-4" cy="-37.6" r="2.5" fill="#4BA356" stroke={EYE_INK} strokeWidth="0.9" />
            <circle cx="-4" cy="-37.6" r="1.4" fill={EYE_INK} />
            <circle cx="-3.1" cy="-38.5" r="0.85" fill="#FFFFFF" />
            <circle cx="4" cy="-37.6" r="2.5" fill="#4BA356" stroke={EYE_INK} strokeWidth="0.9" />
            <circle cx="4" cy="-37.6" r="1.4" fill={EYE_INK} />
            <circle cx="4.9" cy="-38.5" r="0.85" fill="#FFFFFF" />
          </g>
          <path d="M-3.3 -32c1.9 2 4.7 2 6.6 0" stroke="#C55D75" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'simba': {
      return (
        <>
          {/* Fluffy tufted wagging tail */}
          <g
            className="ea-anim-tail"
            style={{ transformBox: 'fill-box', transformOrigin: 'right bottom' }}
          >
            <path d="M-10 -12Q-22 -16 -20 -27" stroke={SIMBA_GOLD_DARK} strokeWidth="4.4" strokeLinecap="round" fill="none" />
            <path d="M-10 -12Q-22 -16 -20 -27" stroke={SIMBA_GOLD} strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M-20 -26.5c-3.4-1.4-4.2-5.4-0.6-6.6 3.2-1 4.6 3.4 0.6 6.6z" fill="#8C4E14" stroke="#5E300C" strokeWidth="1.2" strokeLinejoin="round" />
          </g>
          {/* Seated golden cub body */}
          <ellipse cx="0" cy="-14" rx="12" ry="11.6" fill={SIMBA_GOLD} stroke={SIMBA_GOLD_DARK} strokeWidth="2.1" />
          <ellipse cx="0" cy="-12.8" rx="7.2" ry="7.6" fill={SIMBA_CREAM} opacity="0.9" />
          {/* Adorable golden cub paws */}
          <ellipse cx="-7.6" cy="-2" rx="5.1" ry="3.8" fill={SIMBA_GOLD} stroke={SIMBA_GOLD_DARK} strokeWidth="1.9" />
          <ellipse cx="7.6" cy="-2" rx="5.1" ry="3.8" fill={SIMBA_GOLD} stroke={SIMBA_GOLD_DARK} strokeWidth="1.9" />
          <path d="M-9 -2v1.6M-6.2 -2v1.6M6.2 -2v1.6M9 -2v1.6" stroke={SIMBA_GOLD_DARK} strokeWidth="1.2" strokeLinecap="round" />
          {/* Cute dark-rimmed cub ears */}
          <circle cx="-11.5" cy="-44.2" r="5.6" fill={SIMBA_GOLD} stroke={SIMBA_GOLD_DARK} strokeWidth="2" />
          <path d="M-16 -46.8c1.4-3 5.4-3.8 8-1.6" stroke="#5E300C" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="-10.8" cy="-43.5" r="3" fill="#F9C6A0" />
          <circle cx="11.5" cy="-44.2" r="5.6" fill={SIMBA_GOLD} stroke={SIMBA_GOLD_DARK} strokeWidth="2" />
          <path d="M16 -46.8c-1.4-3-5.4-3.8-8-1.6" stroke="#5E300C" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="10.8" cy="-43.5" r="3" fill="#F9C6A0" />
          {/* Cub head */}
          <ellipse cx="0" cy="-34.5" rx="13.4" ry="11.8" fill={SIMBA_GOLD} stroke={SIMBA_GOLD_DARK} strokeWidth="2.1" />
          {/* Playful tuft on top */}
          <path d="M-2.8 -46c0.8-3.4 2.8-4.4 3.6-1.8 1.2-2 3.2-0.6 2.2 2.2" fill={SIMBA_GOLD} stroke={SIMBA_GOLD_DARK} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          {/* Cream muzzle & rosy cheeks */}
          <ellipse cx="0" cy="-29.5" rx="7" ry="4.6" fill={SIMBA_CREAM} />
          <ellipse cx="-8.8" cy="-31.4" rx="2.5" ry="1.8" fill={CHEEK_PINK} opacity="0.6" />
          <ellipse cx="8.8" cy="-31.4" rx="2.5" ry="1.8" fill={CHEEK_PINK} opacity="0.6" />
          {/* Blinking amber-brown eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="-5.2" cy="-36.2" r="2.9" fill="#B56822" stroke={EYE_INK} strokeWidth="1" />
            <circle cx="-5" cy="-36.3" r="1.7" fill={EYE_INK} />
            <circle cx="-4.1" cy="-37.3" r="0.95" fill="#FFFFFF" />
            <circle cx="5.2" cy="-36.2" r="2.9" fill="#B56822" stroke={EYE_INK} strokeWidth="1" />
            <circle cx="5" cy="-36.3" r="1.7" fill={EYE_INK} />
            <circle cx="5.9" cy="-37.3" r="0.95" fill="#FFFFFF" />
          </g>
          {/* Pink triangular nose & joyful smile */}
          <path d="M-3 -32.2c0-1 1.4-1.5 3-1.5s3 0.5 3 1.5c0 1.2-1.8 2.4-3 2.4s-3-1.2-3-2.4z" fill={SIMBA_NOSE} stroke={SIMBA_NOSE_DARK} strokeWidth="1.1" />
          <path d="M0 -29.8v1.2M-3.8 -28c1.2 1.6 2.8 1.6 3.8 0.1 1 1.5 2.6 1.5 3.8-0.1" stroke="#6E3912" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </>
      );
    }

    case 'stitch': {
      return (
        <>
          {/* Left cute arm */}
          <path d="M-10 -20Q-16 -15 -14 -9.5" stroke={STITCH_BLUE_DARK} strokeWidth="6.2" strokeLinecap="round" fill="none" />
          <path d="M-10 -20Q-16 -15 -14 -9.5" stroke={STITCH_BLUE} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* Right waving arm */}
          <g
            className="ea-anim-wave"
            style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
          >
            <path d="M10 -20Q16 -24 17.5 -29.5" stroke={STITCH_BLUE_DARK} strokeWidth="6.2" strokeLinecap="round" fill="none" />
            <path d="M10 -20Q16 -24 17.5 -29.5" stroke={STITCH_BLUE} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          </g>
          {/* Plump blue feet */}
          <ellipse cx="-7.2" cy="-2" rx="5.2" ry="3.4" fill={STITCH_BLUE} stroke={STITCH_BLUE_DARK} strokeWidth="1.8" />
          <ellipse cx="7.2" cy="-2" rx="5.2" ry="3.4" fill={STITCH_BLUE} stroke={STITCH_BLUE_DARK} strokeWidth="1.8" />
          <path d="M-9 -1.5v1.2M-6.8 -1.5v1.2M6.8 -1.5v1.2M9 -1.5v1.2" stroke={STITCH_NOSE} strokeWidth="1.2" strokeLinecap="round" />
          {/* Plump alien body & light-blue belly patch */}
          <ellipse cx="0" cy="-14" rx="12.2" ry="11.8" fill={STITCH_BLUE} stroke={STITCH_BLUE_DARK} strokeWidth="2" />
          <ellipse cx="0" cy="-12.8" rx="7.6" ry="7.8" fill={STITCH_LIGHT} />
          {/* Big floppy pink-lined notched ears */}
          <g
            className="ea-anim-ear-l"
            style={{ transformBox: 'fill-box', transformOrigin: 'right center' }}
          >
            <path d="M-9 -38C-17 -43.5 -23 -42.5 -23.5 -36.5c-0.3 3.8 2.6 5.8 4.6 6l-1.2 2c2 1.8 6.4 2 11 -1z" fill={STITCH_BLUE} stroke={STITCH_BLUE_DARK} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M-10.2 -36.5C-16 -40.5 -20.2 -39.8 -20.4 -36.6c-0.2 2.5 3.6 4.8 9.8 3.2z" fill={STITCH_EAR_PINK} />
          </g>
          <g
            className="ea-anim-ear-r"
            style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
          >
            <path d="M9 -38C17 -43.5 23 -42.5 23.5 -36.5c0.3 3.8-2.6 5.8-4.6 6l1.2 2c-2 1.8-6.4 2-11 -1z" fill={STITCH_BLUE} stroke={STITCH_BLUE_DARK} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M10.2 -36.5C16 -40.5 20.2 -39.8 20.4 -36.6c0.2 2.5-3.6 4.8-9.8 3.2z" fill={STITCH_EAR_PINK} />
          </g>
          {/* Forehead tuft */}
          <path d="M-3 -46.5c0.8-3.6 2.8-4.6 3.8-1.8 1.2-2.4 3.4-0.8 2.4 2.2" fill={STITCH_LIGHT} stroke={STITCH_BLUE_DARK} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          {/* Head */}
          <ellipse cx="0" cy="-34.5" rx="13" ry="12" fill={STITCH_BLUE} stroke={STITCH_BLUE_DARK} strokeWidth="2.1" />
          {/* Eye patches */}
          <ellipse cx="-6.6" cy="-36.5" rx="5.2" ry="5.6" fill={STITCH_LIGHT} transform="rotate(-18 -6.6 -36.5)" />
          <ellipse cx="6.6" cy="-36.5" rx="5.2" ry="5.6" fill={STITCH_LIGHT} transform="rotate(18 6.6 -36.5)" />
          {/* Shiny dark blink eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <ellipse cx="-6.6" cy="-36.6" rx="3" ry="3.5" fill="#1C2236" transform="rotate(-14 -6.6 -36.6)" />
            <circle cx="-5.6" cy="-37.8" r="1.15" fill="#FFFFFF" />
            <ellipse cx="6.6" cy="-36.6" rx="3" ry="3.5" fill="#1C2236" transform="rotate(14 6.6 -36.6)" />
            <circle cx="7.4" cy="-37.8" r="1.15" fill="#FFFFFF" />
          </g>
          {/* Plump navy nose & wide cheeky toothy smile */}
          <ellipse cx="0" cy="-33.2" rx="3.8" ry="2.7" fill={STITCH_NOSE} stroke="#142F5C" strokeWidth="1.1" />
          <path d="M-8.8 -28.8c3 5.6 14.6 5.6 17.6 0-3 1.2-5.8 1.6-8.8 1.6s-5.8-0.4-8.8-1.6z" fill="#661D39" stroke="#1A3B6B" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M-6 -28l1 1.6 1.5-1.2 1.5 1.2 2-1 2 1 1.5-1.2 1.5 1.2 1-1.6" fill="#FFFFFF" />
        </>
      );
    }

    case 'arielle': {
      return (
        <>
          {/* Flowing ruby-red hair behind shoulders */}
          <g
            className="ea-anim-cape"
            style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}
          >
            <path
              d="M-12.5 -44c-6 10-7.2 20-5.2 28.5 3.6 0.8 7 0 9-2.2L-7 -28H7l1.7 10.3c2 2.2 5.4 3 9 2.2 2-8.5 0.8-18.5-5.2-28.5z"
              fill={ARIELLE_HAIR}
              stroke={ARIELLE_HAIR_DARK}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </g>
          {/* Gentle swishing mermaid tail fin resting right onto the pedestal */}
          <g
            className="ea-anim-tail"
            style={{ transformBox: 'fill-box', transformOrigin: 'right bottom' }}
          >
            <path
              d="M-9.5 -2.2c-5.8-2.2-9.5-7.4-8.6-12.2 3.2 2.4 5.2 4.6 6.8 6.8-0.8-3.4-0.4-7 1.4-9.8 2.4 4.2 3.2 9.4 2.4 14z"
              fill={ARIELLE_TEAL_LIGHT}
              stroke={ARIELLE_TEAL_DARK}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </g>
          {/* Shimmering teal mermaid tail curving gracefully onto pedestal */}
          <path
            d="M-6.4 -19.2H6.4c3 7.5 3.2 14-0.5 18.2C2.4 2.4-7 2-11 -1.8c3.6-4.2 3.2-10.2 4.6-17.4z"
            fill={ARIELLE_TEAL}
            stroke={ARIELLE_TEAL_DARK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M-4.2 -13.5c2.2 1.2 6.2 1.2 8.4 0M-5 -8c2.2 1.4 6.6 1.4 8.8 0" stroke={ARIELLE_TEAL_LIGHT} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" fill="none" />
          {/* Waist & left arm */}
          <rect x="-5.4" y="-26.5" width="10.8" height="8" rx="3" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.4" />
          <path d="M-5.5 -25Q-12.5 -22 -12.5 -16.5" stroke={FAIR_SKIN_DARK} strokeWidth="4.4" strokeLinecap="round" fill="none" />
          <path d="M-5.5 -25Q-12.5 -22 -12.5 -16.5" stroke={FAIR_SKIN} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* Right waving arm */}
          <g
            className="ea-anim-wave"
            style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
          >
            <path d="M5.5 -25Q12.5 -26.5 15 -31" stroke={FAIR_SKIN_DARK} strokeWidth="4.4" strokeLinecap="round" fill="none" />
            <path d="M5.5 -25Q12.5 -26.5 15 -31" stroke={FAIR_SKIN} strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <circle cx="15.4" cy="-31.4" r="2.2" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.1" />
          </g>
          {/* Purple seashell top */}
          <ellipse cx="-3.6" cy="-24" rx="4.2" ry="3.2" fill={ARIELLE_SHELL} stroke={ARIELLE_SHELL_DARK} strokeWidth="1.4" transform="rotate(-14 -3.6 -24)" />
          <ellipse cx="3.6" cy="-24" rx="4.2" ry="3.2" fill={ARIELLE_SHELL} stroke={ARIELLE_SHELL_DARK} strokeWidth="1.4" transform="rotate(14 3.6 -24)" />
          {/* Head & voluminous ruby-red hair crest */}
          <ellipse cx="0" cy="-39.5" rx="12.6" ry="12.8" fill={ARIELLE_HAIR} stroke={ARIELLE_HAIR_DARK} strokeWidth="1.8" />
          <ellipse cx="0" cy="-37.5" rx="10" ry="10.4" fill={FAIR_SKIN} stroke={FAIR_SKIN_DARK} strokeWidth="1.7" />
          {/* Swept ruby bangs */}
          <path
            d="M-10.4 -38.6c0.4-8 5.4-12.6 12.2-12 4.6 0.4 8 4 8.2 9.8-2.4-3.4-5.8-5-9.8-4.4-4.4 0.6-7.6 3.2-10.6 6.6z"
            fill={ARIELLE_HAIR}
            stroke={ARIELLE_HAIR_DARK}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Golden starfish hair clip */}
          <path
            d="M8.6 -48l0.9 2.1 2.2 0.2-1.7 1.4 0.5 2.2-1.9-1.2-1.9 1.2 0.5-2.2-1.7-1.4 2.2-0.2z"
            fill="#FCD34D"
            stroke="#B48112"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <ellipse cx="-6.2" cy="-34.4" rx="2.3" ry="1.5" fill={CHEEK_PINK} opacity="0.65" />
          <ellipse cx="6.2" cy="-34.4" rx="2.3" ry="1.5" fill={CHEEK_PINK} opacity="0.65" />
          {/* Sparkling blue blink eyes */}
          <g
            className="ea-anim-blink"
            style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}
          >
            <circle cx="-4" cy="-37.6" r="2.5" fill="#3B9AE1" stroke={EYE_INK} strokeWidth="0.9" />
            <circle cx="-4" cy="-37.6" r="1.4" fill={EYE_INK} />
            <circle cx="-3.1" cy="-38.5" r="0.85" fill="#FFFFFF" />
            <circle cx="4" cy="-37.6" r="2.5" fill="#3B9AE1" stroke={EYE_INK} strokeWidth="0.9" />
            <circle cx="4" cy="-37.6" r="1.4" fill={EYE_INK} />
            <circle cx="4.9" cy="-38.5" r="0.85" fill="#FFFFFF" />
          </g>
          <path d="M-3.3 -32c1.9 2.1 4.7 2.1 6.6 0" stroke="#CC4B62" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </>
      );
    }
  }
}
