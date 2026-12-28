import type { ReactNode } from 'react';
import type { FigureType } from '../types/game';

export type DisneyExtraType =
  | 'flynn'
  | 'eric'
  | 'aladdin'
  | 'kristoff'
  | 'charming'
  | 'belle'
  | 'jasmin'
  | 'moana'
  | 'donald'
  | 'baymax';

const DISNEY_EXTRA_SET = new Set<string>([
  'flynn',
  'eric',
  'aladdin',
  'kristoff',
  'charming',
  'belle',
  'jasmin',
  'moana',
  'donald',
  'baymax',
]);

export function isDisneyExtraFigure(figure: FigureType): figure is DisneyExtraType {
  return DISNEY_EXTRA_SET.has(figure);
}

export const DISNEY_EXTRA_CROWN_OFFSETS: Record<DisneyExtraType, number> = {
  flynn: -62,
  eric: -62,
  aladdin: -64,
  kristoff: -62,
  charming: -65,
  belle: -64,
  jasmin: -63,
  moana: -62,
  donald: -63,
  baymax: -61,
};

const EYE_INK = '#2C2A3A';

function ExpressiveEye({
  cx,
  cy,
  iris = '#4A3628',
  lashes = false,
}: {
  cx: number;
  cy: number;
  iris?: string;
  lashes?: boolean;
}) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx="3.4" ry="4.1" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.2" />
      <circle cx={cx} cy={cy + 0.3} r="2.2" fill={iris} />
      <circle cx={cx} cy={cy + 0.4} r="1.2" fill={EYE_INK} />
      <circle cx={cx + 0.8} cy={cy - 1} r="0.9" fill="#FFFFFF" />
      {lashes && (
        <path
          d={`M${cx - 3.3} ${cy - 2.2} Q${cx} ${cy - 4.8} ${cx + 3.3} ${cy - 2.2}`}
          fill="none"
          stroke={EYE_INK}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function renderHead64(figure: DisneyExtraType): ReactNode {
  switch (figure) {
    case 'flynn':
      return (
        <>
          {/* Ears */}
          <circle cx="16.5" cy="34.5" r="3.6" fill="#F2BA91" stroke="#9C603A" strokeWidth="1.6" />
          <circle cx="47.5" cy="34.5" r="3.6" fill="#F2BA91" stroke="#9C603A" strokeWidth="1.6" />
          {/* Head */}
          <ellipse cx="32" cy="34.5" rx="15" ry="16" fill="#F7C7A0" stroke="#9C603A" strokeWidth="2" />
          {/* Rich layered brown hair */}
          <path
            d="M15.5 31 Q15 13 32 12.5 Q49 13 48.5 31 Q43 21 35 23.5 Q28 19 22 25 Q18 24 15.5 31 Z"
            fill="#6A422B"
            stroke="#422616"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M22 17.5 Q31 14.5 40 18" fill="none" stroke="#8F5E42" strokeWidth="2" strokeLinecap="round" />
          {/* Eyebrows */}
          <path d="M22.5 27.5 Q26 25.8 29.5 27.5" fill="none" stroke="#422616" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M34.5 27.5 Q38 25.8 41.5 27.5" fill="none" stroke="#422616" strokeWidth="1.8" strokeLinecap="round" />
          <ExpressiveEye cx={26} cy={32.5} iris="#5B3B28" />
          <ExpressiveEye cx={38} cy={32.5} iris="#5B3B28" />
          {/* Nose & smirk + goatee */}
          <path d="M31.5 34.5 Q32.5 37 31 38" fill="none" stroke="#B6764E" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M27.5 40.5 Q32 43.2 37 39.8" fill="none" stroke="#6A422B" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M29 45.5 L32 49 L35 45.5" fill="none" stroke="#53311E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case 'eric':
      return (
        <>
          <circle cx="16.5" cy="34.5" r="3.6" fill="#F8CEB0" stroke="#9C603A" strokeWidth="1.6" />
          <circle cx="47.5" cy="34.5" r="3.6" fill="#F8CEB0" stroke="#9C603A" strokeWidth="1.6" />
          <ellipse cx="32" cy="34.5" rx="15" ry="16" fill="#FFE0C8" stroke="#9C603A" strokeWidth="2" />
          {/* Thick wavy raven hair */}
          <path
            d="M15.5 31.5 Q14 13 33 12 Q49.5 13 48.5 31 Q41 20 33 23.5 Q24 19 15.5 31.5 Z"
            fill="#1E212E"
            stroke="#10121A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M21 17 Q32 13.5 42 18" fill="none" stroke="#454B66" strokeWidth="2" strokeLinecap="round" />
          <path d="M22.5 27.8 Q26 26.2 29.5 27.8" fill="none" stroke="#1E212E" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M34.5 27.8 Q38 26.2 41.5 27.8" fill="none" stroke="#1E212E" strokeWidth="1.7" strokeLinecap="round" />
          <ExpressiveEye cx={26} cy={32.8} iris="#2E86DE" />
          <ExpressiveEye cx={38} cy={32.8} iris="#2E86DE" />
          <path d="M31.5 35 Q32.5 37.2 31 38" fill="none" stroke="#C58B68" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M27.5 41.5 Q32 45 36.5 41.5" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'aladdin':
      return (
        <>
          <circle cx="17" cy="35" r="3.5" fill="#E3A578" stroke="#8C5832" strokeWidth="1.6" />
          <circle cx="47" cy="35" r="3.5" fill="#E3A578" stroke="#8C5832" strokeWidth="1.6" />
          <ellipse cx="32" cy="35" rx="14.5" ry="15.5" fill="#F0B98E" stroke="#8C5832" strokeWidth="2" />
          {/* Dark tousled hair */}
          <path
            d="M16 31 Q17 16 32 16 Q47 16 48 31 Q40 22 33 25 Q24 21 16 31 Z"
            fill="#1D1E28"
            stroke="#101118"
            strokeWidth="1.5"
          />
          {/* Iconic little red Fez hat with gold tassel */}
          <path d="M25.5 18 L27.5 8.5 L37.5 8.5 L39.5 18 Z" fill="#E64846" stroke="#9B2220" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M32.5 8.5 Q37 11 36.5 16" fill="none" stroke="#F7C948" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22.5 28.5 Q26 27 29.5 28.5" fill="none" stroke="#1D1E28" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M34.5 28.5 Q38 27 41.5 28.5" fill="none" stroke="#1D1E28" strokeWidth="1.7" strokeLinecap="round" />
          <ExpressiveEye cx={26} cy={33.5} iris="#422B1D" />
          <ExpressiveEye cx={38} cy={33.5} iris="#422B1D" />
          <path d="M27.5 41.5 Q32 45 36.5 41.5" fill="none" stroke="#6D3B23" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'kristoff':
      return (
        <>
          <circle cx="16.5" cy="34.5" r="3.6" fill="#F8CEB0" stroke="#A66B46" strokeWidth="1.6" />
          <circle cx="47.5" cy="34.5" r="3.6" fill="#F8CEB0" stroke="#A66B46" strokeWidth="1.6" />
          <ellipse cx="32" cy="34.5" rx="15" ry="15.8" fill="#FFE0C8" stroke="#A66B46" strokeWidth="2" />
          {/* Messy golden-blonde Nordic hair */}
          <path
            d="M14.5 31 Q15 11.5 32 12 Q49 12 49.5 31 Q42 20 35 23.5 Q27 19 20 25 Z"
            fill="#E8B948"
            stroke="#9B6E14"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M21 17 Q32 14 43 18" fill="none" stroke="#FCE08B" strokeWidth="2" strokeLinecap="round" />
          <path d="M22.5 28 Q26 26.5 29.5 28" fill="none" stroke="#9B6E14" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M34.5 28 Q38 26.5 41.5 28" fill="none" stroke="#9B6E14" strokeWidth="1.7" strokeLinecap="round" />
          <ExpressiveEye cx={26} cy={33.2} iris="#5C4432" />
          <ExpressiveEye cx={38} cy={33.2} iris="#5C4432" />
          <circle cx="21.5" cy="38" r="2.6" fill="#FF9FA6" opacity="0.55" />
          <circle cx="42.5" cy="38" r="2.6" fill="#FF9FA6" opacity="0.55" />
          <path d="M27.5 41.5 Q32 44.8 36.5 41.5" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'charming':
      return (
        <>
          <circle cx="16.5" cy="35" r="3.5" fill="#F8CEB0" stroke="#A66B46" strokeWidth="1.6" />
          <circle cx="47.5" cy="35" r="3.5" fill="#F8CEB0" stroke="#A66B46" strokeWidth="1.6" />
          <ellipse cx="32" cy="35" rx="14.8" ry="15.5" fill="#FFE0C8" stroke="#A66B46" strokeWidth="2" />
          <path
            d="M16.5 31 Q17.5 16 32 16 Q46.5 16 47.5 31 Q39 22 32 24.5 Q24 22 16.5 31 Z"
            fill="#8C5832"
            stroke="#5C361A"
            strokeWidth="1.5"
          />
          {/* Royal gold crown with ruby & sapphires */}
          <polygon
            points="20,19.5 22.5,9.5 27.5,15 32,7.5 36.5,15 41.5,9.5 44,19.5"
            fill="#F7C948"
            stroke="#B57B0A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="14.5" r="2" fill="#EE5D5B" />
          <circle cx="24" cy="16" r="1.4" fill="#4EA3E3" />
          <circle cx="40" cy="16" r="1.4" fill="#4EA3E3" />
          <ExpressiveEye cx={26} cy={34} iris="#3B7DD8" />
          <ExpressiveEye cx={38} cy={34} iris="#3B7DD8" />
          <path d="M27.5 41.5 Q32 45 36.5 41.5" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'belle':
      return (
        <>
          {/* Flowing brown hair behind + signature top bun */}
          <path d="M14 31 Q13 48 20 53 L23 36 Z" fill="#6A422B" stroke="#422616" strokeWidth="1.4" />
          <path d="M50 31 Q51 48 44 53 L41 36 Z" fill="#6A422B" stroke="#422616" strokeWidth="1.4" />
          <circle cx="32" cy="13.5" r="7.5" fill="#6A422B" stroke="#422616" strokeWidth="1.8" />
          <path d="M26 16 Q32 19 38 16" fill="none" stroke="#F7C948" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="32" cy="34.5" rx="14.8" ry="15.5" fill="#FFE0C8" stroke="#A66B46" strokeWidth="2" />
          <path
            d="M16.5 32 Q18 16 32 16 Q46 16 47.5 32 Q39 23 32 25.5 Q24 23 16.5 32 Z"
            fill="#6A422B"
            stroke="#422616"
            strokeWidth="1.5"
          />
          <path d="M22 19.5 Q27 17.5 31 20" fill="none" stroke="#8F5E42" strokeWidth="1.6" strokeLinecap="round" />
          <ExpressiveEye cx={26} cy={33.5} iris="#6B4423" lashes />
          <ExpressiveEye cx={38} cy={33.5} iris="#6B4423" lashes />
          <ellipse cx="21.5" cy="38.2" rx="2.8" ry="1.9" fill="#FF9FA6" opacity="0.68" />
          <ellipse cx="42.5" cy="38.2" rx="2.8" ry="1.9" fill="#FF9FA6" opacity="0.68" />
          <path d="M28 41.5 Q32 44.5 36 41.5" fill="none" stroke="#C23E5B" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'jasmin':
      return (
        <>
          {/* Voluminous black ponytail with turquoise bands */}
          <path d="M44 26 Q56 32 52 49 Q45 50 43 38 Z" fill="#1C1E29" stroke="#0F1016" strokeWidth="1.6" />
          <circle cx="46" cy="30" r="2.6" fill="#2AA8A8" stroke="#FFFDF7" strokeWidth="1" />
          {/* Gold hoop earrings */}
          <circle cx="16.5" cy="38.5" r="3" fill="none" stroke="#F7C948" strokeWidth="2" />
          <circle cx="47.5" cy="38.5" r="3" fill="none" stroke="#F7C948" strokeWidth="2" />
          <ellipse cx="32" cy="34.5" rx="14.5" ry="15.2" fill="#F0B98E" stroke="#8C5832" strokeWidth="2" />
          <path
            d="M16 31 Q17 13.5 32 13.5 Q47 13.5 48 31 Q39 22 32 25.5 Q24 22 16 31 Z"
            fill="#1C1E29"
            stroke="#0F1016"
            strokeWidth="1.5"
          />
          {/* Turquoise headband + sapphire jewel */}
          <path d="M19 21 Q32 15.5 45 21" fill="none" stroke="#2AA8A8" strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="32" cy="18" r="3.2" fill="#4EA3E3" stroke="#FFFDF7" strokeWidth="1.3" />
          <ExpressiveEye cx={26} cy={33.5} iris="#422B1D" lashes />
          <ExpressiveEye cx={38} cy={33.5} iris="#422B1D" lashes />
          <ellipse cx="21.5" cy="38" rx="2.6" ry="1.8" fill="#FF9FA6" opacity="0.55" />
          <ellipse cx="42.5" cy="38" rx="2.6" ry="1.8" fill="#FF9FA6" opacity="0.55" />
          <path d="M28 41.5 Q32 44.5 36 41.5" fill="none" stroke="#A63551" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'moana':
      return (
        <>
          {/* Thick wavy island hair */}
          <path d="M12.5 28 Q10 47 17.5 53 L22 35 Z" fill="#3B251B" stroke="#24150E" strokeWidth="1.5" />
          <path d="M51.5 28 Q54 47 46.5 53 L42 35 Z" fill="#3B251B" stroke="#24150E" strokeWidth="1.5" />
          <ellipse cx="32" cy="34.5" rx="14.8" ry="15.2" fill="#E8AA7F" stroke="#8C5832" strokeWidth="2" />
          <path
            d="M15.5 30.5 Q17.5 13.5 32 13.5 Q46.5 13.5 48.5 30.5 Q39 22 32 24.5 Q24 22 15.5 30.5 Z"
            fill="#3B251B"
            stroke="#24150E"
            strokeWidth="1.5"
          />
          <path d="M21 18.5 Q32 15 43 18.5" fill="none" stroke="#5E3C2C" strokeWidth="1.8" strokeLinecap="round" />
          {/* Hibiscus flower */}
          <circle cx="19.5" cy="21" r="4.8" fill="#EB68A0" stroke="#FFFDF7" strokeWidth="1.4" />
          <circle cx="19.5" cy="21" r="1.7" fill="#F7C948" />
          <ExpressiveEye cx={26} cy={33.5} iris="#4E3222" lashes />
          <ExpressiveEye cx={38} cy={33.5} iris="#4E3222" lashes />
          <ellipse cx="21.5" cy="38" rx="2.6" ry="1.8" fill="#FF9FA6" opacity="0.55" />
          <ellipse cx="42.5" cy="38" rx="2.6" ry="1.8" fill="#FF9FA6" opacity="0.55" />
          <path d="M27.5 40.8 Q32 45 36.5 40.8" fill="none" stroke="#7A3B23" strokeWidth="2.1" strokeLinecap="round" />
        </>
      );
    case 'donald':
      return (
        <>
          {/* Fluffy feather tufts */}
          <path d="M16 32 Q13 28 17 26" fill="none" stroke="#8592A3" strokeWidth="2" strokeLinecap="round" />
          <path d="M48 32 Q51 28 47 26" fill="none" stroke="#8592A3" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="34.5" r="15.8" fill="#FFFDF7" stroke="#8592A3" strokeWidth="2.2" />
          {/* Sailor cap + black ribbon */}
          <path d="M17.5 22 Q32 9.5 46.5 22 Z" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
          <path d="M22 18 Q32 13 42 18" fill="none" stroke="#85C7F2" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="19.5" y="19.5" width="25" height="5" rx="2.2" fill="#246394" />
          <path d="M43 22 L50 26 L46 27 Z" fill="#246394" />
          {/* Big expressive duck eyes */}
          <ExpressiveEye cx={26} cy={30.5} iris="#2E86DE" />
          <ExpressiveEye cx={38} cy={30.5} iris="#2E86DE" />
          {/* Iconic orange duck bill */}
          <ellipse cx="32" cy="40.5" rx="11.5" ry="6.2" fill="#F59B33" stroke="#B86210" strokeWidth="2" />
          <path d="M23 40 Q32 43.5 41 40" fill="none" stroke="#B86210" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="29" cy="38.2" rx="3" ry="1.2" fill="#FFBE6B" opacity="0.7" />
        </>
      );
    case 'baymax':
      return (
        <>
          {/* Soft inflatable robot head with subtle shading */}
          <ellipse cx="32" cy="34.5" rx="20" ry="16" fill="#FFFFFF" stroke="#9AA8B8" strokeWidth="2.4" />
          <ellipse cx="26" cy="24.5" rx="8" ry="3.2" fill="#F1F5F9" />
          <line x1="22.5" y1="34.5" x2="41.5" y2="34.5" stroke="#2C2A3A" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="22" cy="34.5" r="3.6" fill="#2C2A3A" />
          <circle cx="42" cy="34.5" r="3.6" fill="#2C2A3A" />
          <circle cx="21.1" cy="33.4" r="1.1" fill="#FFFFFF" />
          <circle cx="41.1" cy="33.4" r="1.1" fill="#FFFFFF" />
        </>
      );
  }
}

export function DisneyExtraAvatar({ figure }: { figure: DisneyExtraType }) {
  return renderHead64(figure);
}

export function DisneyExtraBody({ figure }: { figure: DisneyExtraType }) {
  if (figure === 'baymax') {
    return (
      <g>
        {/* Baymax plush legs & arms + chest port */}
        <ellipse cx="-7" cy="-5" rx="5.5" ry="5" fill="#F8FAFC" stroke="#9AA8B8" strokeWidth="2" />
        <ellipse cx="7" cy="-5" rx="5.5" ry="5" fill="#F8FAFC" stroke="#9AA8B8" strokeWidth="2" />
        <ellipse cx="-16" cy="-19" rx="5" ry="10" transform="rotate(14 -16 -19)" fill="#FFFFFF" stroke="#9AA8B8" strokeWidth="2" />
        <ellipse cx="16" cy="-19" rx="5" ry="10" transform="rotate(-14 16 -19)" fill="#FFFFFF" stroke="#9AA8B8" strokeWidth="2" />
        <ellipse cx="0" cy="-19" rx="16.5" ry="15" fill="#FFFFFF" stroke="#9AA8B8" strokeWidth="2.2" />
        <circle cx="6.5" cy="-22" r="3.2" fill="#E2E8F0" stroke="#9AA8B8" strokeWidth="1.4" />
        <g transform="translate(-17 -58) scale(0.54)">{renderHead64(figure)}</g>
      </g>
    );
  }
  if (figure === 'donald') {
    return (
      <g>
        <ellipse cx="-6.5" cy="-4" rx="6.2" ry="3.6" fill="#F59B33" stroke="#B86210" strokeWidth="1.6" />
        <ellipse cx="6.5" cy="-4" rx="6.2" ry="3.6" fill="#F59B33" stroke="#B86210" strokeWidth="1.6" />
        {/* Sailor tunic with white collar & red bow */}
        <ellipse cx="0" cy="-18" rx="13.5" ry="12" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
        <path d="M-9 -27 L0 -21 L9 -27" fill="none" stroke="#FFFDF7" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points="-5.5,-24.5 0,-21 -5.5,-17.5" fill="#EE5D5B" stroke="#9E2B29" strokeWidth="1" />
        <polygon points="5.5,-24.5 0,-21 5.5,-17.5" fill="#EE5D5B" stroke="#9E2B29" strokeWidth="1" />
        <circle cx="0" cy="-21" r="1.8" fill="#EE5D5B" />
        <g transform="translate(-17 -59) scale(0.54)">{renderHead64(figure)}</g>
      </g>
    );
  }
  if (figure === 'belle') {
    return (
      <g>
        {/* Layered golden ballgown */}
        <path
          d="M-10 -31 L10 -31 L17 -5 Q0 -1 -17 -5 Z"
          fill="#F7C948"
          stroke="#B57B0A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M-13 -12 Q-5 -7 0 -11 Q5 -7 13 -12" fill="none" stroke="#FFF3B8" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="0" cy="-23" r="2.6" fill="#EE5D5B" stroke="#9E2B29" strokeWidth="1" />
        <g transform="translate(-17 -59) scale(0.54)">{renderHead64(figure)}</g>
      </g>
    );
  }
  if (figure === 'jasmin') {
    return (
      <g>
        {/* Turquoise palace outfit + gold sash */}
        <rect x="-8" y="-15" width="7" height="13" rx="3.5" fill="#2AA8A8" stroke="#166D6D" strokeWidth="1.6" />
        <rect x="1" y="-15" width="7" height="13" rx="3.5" fill="#2AA8A8" stroke="#166D6D" strokeWidth="1.6" />
        <path d="M-10 -31 L10 -31 L12 -14 L-12 -14 Z" fill="#2AA8A8" stroke="#166D6D" strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="-11" y="-18" width="22" height="3.5" rx="1.5" fill="#F7C948" />
        <g transform="translate(-17 -59) scale(0.54)">{renderHead64(figure)}</g>
      </g>
    );
  }
  if (figure === 'moana') {
    return (
      <g>
        {/* Island skirt & coral top + Heart of Te Fiti necklace */}
        <rect x="-7.5" y="-11" width="5.5" height="11" rx="2.5" fill="#E8AA7F" />
        <rect x="2" y="-11" width="5.5" height="11" rx="2.5" fill="#E8AA7F" />
        <path d="M-11 -19 L11 -19 L14 -7 L-14 -7 Z" fill="#F4E3C1" stroke="#B5925B" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M-10 -31 L10 -31 L11 -19 L-11 -19 Z" fill="#EE5D5B" stroke="#9E2B29" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="0" cy="-27" r="2.5" fill="#47B881" stroke="#FFFDF7" strokeWidth="1" />
        <g transform="translate(-17 -59) scale(0.54)">{renderHead64(figure)}</g>
      </g>
    );
  }

  // Princes: Flynn, Erik, Aladdin, Kristoff, Charming with rich vests/sashes/boots
  const princeOutfit: Record<'flynn' | 'eric' | 'aladdin' | 'kristoff' | 'charming', { top: string; vest?: string; belt: string }> = {
    flynn: { top: '#FFFDF7', vest: '#2AA8A8', belt: '#8C5832' },
    eric: { top: '#FFFDF7', vest: '#2563EB', belt: '#EE5D5B' },
    aladdin: { top: '#F4E8FA', vest: '#7A3E9D', belt: '#EE5D5B' },
    kristoff: { top: '#6E7A8A', vest: '#495260', belt: '#C94543' },
    charming: { top: '#FFFDF7', vest: '#EE5D5B', belt: '#F7C948' },
  };
  const style = princeOutfit[figure];

  return (
    <g>
      <rect x="-8" y="-14" width="6.5" height="14" rx="3" fill="#2C2A3A" />
      <rect x="1.5" y="-14" width="6.5" height="14" rx="3" fill="#2C2A3A" />
      <path d="M-11 -32 L11 -32 L13 -13 L-13 -13 Z" fill={style.top} stroke="#2C2A3A" strokeWidth="1.8" strokeLinejoin="round" />
      {style.vest && (
        <path d="M-11 -32 L-3 -32 L-3 -13 L-13 -13 Z M11 -32 L3 -32 L3 -13 L13 -13 Z" fill={style.vest} stroke="#2C2A3A" strokeWidth="1.4" />
      )}
      <rect x="-12.5" y="-17.5" width="25" height="4" rx="1.5" fill={style.belt} />
      <g transform="translate(-17 -59) scale(0.54)">{renderHead64(figure)}</g>
    </g>
  );
}
