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
  flynn: -59,
  eric: -59,
  aladdin: -61,
  kristoff: -59,
  charming: -62,
  belle: -61,
  jasmin: -60,
  moana: -60,
  donald: -60,
  baymax: -58,
};

function renderHead64(figure: DisneyExtraType): ReactNode {
  switch (figure) {
    case 'flynn':
      return (
        <>
          <circle cx="32" cy="34" r="15.5" fill="#F8C8A2" stroke="#A66B46" strokeWidth="2.2" />
          <path d="M16 30 Q17 14 32 14 Q47 14 48 30 Q39 21 32 24 Q24 21 16 30 Z" fill="#6A422B" />
          <circle cx="26" cy="33" r="2.7" fill="#2C2A3A" />
          <circle cx="38" cy="33" r="2.7" fill="#2C2A3A" />
          {/* Goatee / charming smile */}
          <path d="M28 40 Q32 42 36 39" fill="none" stroke="#6A422B" strokeWidth="2" strokeLinecap="round" />
          <path d="M29 45 L32 48 L35 45" fill="none" stroke="#6A422B" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'eric':
      return (
        <>
          <circle cx="32" cy="34" r="15.5" fill="#FFE0C8" stroke="#A66B46" strokeWidth="2.2" />
          <path d="M16 31 Q15 13 33 13 Q48 14 48 30 Q40 21 31 23 Q23 20 16 31 Z" fill="#1E202B" />
          <circle cx="26" cy="33" r="2.8" fill="#2A76B0" />
          <circle cx="38" cy="33" r="2.8" fill="#2A76B0" />
          <path d="M28 41 Q32 44 36 41" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'aladdin':
      return (
        <>
          <circle cx="32" cy="35" r="15" fill="#F0B98E" stroke="#8C5832" strokeWidth="2.2" />
          <path d="M16 31 Q18 17 32 17 Q46 17 48 31 Q39 23 32 25 Q24 23 16 31 Z" fill="#1E202B" />
          {/* Little red Fez hat */}
          <path d="M25 18 L27 9 L37 9 L39 18 Z" fill="#EE5D5B" stroke="#9E2B29" strokeWidth="1.8" />
          <circle cx="26" cy="34" r="2.6" fill="#2C2A3A" />
          <circle cx="38" cy="34" r="2.6" fill="#2C2A3A" />
          <path d="M28 41 Q32 44 36 41" fill="none" stroke="#6D3B23" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'kristoff':
      return (
        <>
          <circle cx="32" cy="34" r="15.5" fill="#FFE0C8" stroke="#A66B46" strokeWidth="2.2" />
          {/* Blonde messy hair */}
          <path d="M15 31 Q16 12 32 13 Q48 13 49 31 Q40 20 32 23 Q23 20 15 31 Z" fill="#E8B948" stroke="#A67A1A" strokeWidth="1.8" />
          <circle cx="26" cy="34" r="2.7" fill="#2C2A3A" />
          <circle cx="38" cy="34" r="2.7" fill="#2C2A3A" />
          <path d="M28 41 Q32 44 36 41" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'charming':
      return (
        <>
          <circle cx="32" cy="35" r="15" fill="#FFE0C8" stroke="#A66B46" strokeWidth="2.2" />
          <path d="M17 30 Q18 16 32 16 Q46 16 47 30 Q39 22 32 24 Q24 22 17 30 Z" fill="#8C5832" />
          {/* Gold prince crown */}
          <polygon points="21,19 23,10 28,15 32,8 36,15 41,10 43,19" fill="#F7C948" stroke="#B57B0A" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="26" cy="35" r="2.6" fill="#2C2A3A" />
          <circle cx="38" cy="35" r="2.6" fill="#2C2A3A" />
          <path d="M28 41 Q32 44 36 41" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'belle':
      return (
        <>
          {/* Brown bun on top */}
          <circle cx="32" cy="14" r="7" fill="#6A422B" stroke="#422616" strokeWidth="1.8" />
          <circle cx="32" cy="34" r="15.5" fill="#FFE0C8" stroke="#A66B46" strokeWidth="2.2" />
          <path d="M16 32 Q18 16 32 16 Q46 16 48 32 Q39 23 32 25 Q24 23 16 32 Z" fill="#6A422B" />
          <circle cx="26" cy="34" r="2.7" fill="#2C2A3A" />
          <circle cx="38" cy="34" r="2.7" fill="#2C2A3A" />
          <circle cx="22" cy="38" r="2.5" fill="#FF9EBB" opacity="0.65" />
          <circle cx="42" cy="38" r="2.5" fill="#FF9EBB" opacity="0.65" />
          <path d="M28 41 Q32 44 36 41" fill="none" stroke="#A63551" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'jasmin':
      return (
        <>
          {/* Long black ponytail */}
          <ellipse cx="47" cy="38" rx="6" ry="12" fill="#1E202B" />
          <circle cx="32" cy="34" r="15" fill="#F0B98E" stroke="#8C5832" strokeWidth="2.2" />
          <path d="M16 31 Q17 14 32 14 Q47 14 48 31 Q38 22 32 25 Q25 22 16 31 Z" fill="#1E202B" />
          {/* Turquoise headband */}
          <path d="M20 21 Q32 16 44 21" fill="none" stroke="#2AA8A8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="18" r="3" fill="#4EA3E3" stroke="#FFF" strokeWidth="1.2" />
          <circle cx="26" cy="34" r="2.7" fill="#2C2A3A" />
          <circle cx="38" cy="34" r="2.7" fill="#2C2A3A" />
          <path d="M28 41 Q32 44 36 41" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'moana':
      return (
        <>
          {/* Wavy dark hair */}
          <path d="M14 28 Q12 46 18 52 L22 34 Z" fill="#3B261D" />
          <path d="M50 28 Q52 46 46 52 L42 34 Z" fill="#3B261D" />
          <circle cx="32" cy="34" r="15" fill="#E8AA7F" stroke="#8C5832" strokeWidth="2.2" />
          <path d="M16 30 Q18 14 32 14 Q46 14 48 30 Q39 22 32 24 Q25 22 16 30 Z" fill="#3B261D" />
          {/* Flower clip */}
          <circle cx="20" cy="21" r="4.5" fill="#EB68A0" stroke="#FFFDF7" strokeWidth="1.4" />
          <circle cx="20" cy="21" r="1.6" fill="#F7C948" />
          <circle cx="26" cy="34" r="2.7" fill="#2C2A3A" />
          <circle cx="38" cy="34" r="2.7" fill="#2C2A3A" />
          <path d="M27 40 Q32 44 37 40" fill="none" stroke="#7A3B23" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'donald':
      return (
        <>
          <circle cx="32" cy="34" r="16" fill="#FFFDF7" stroke="#8592A3" strokeWidth="2.2" />
          {/* Sailor cap */}
          <path d="M18 22 Q32 10 46 22 Z" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
          <rect x="20" y="20" width="24" height="5" rx="2" fill="#246394" />
          <circle cx="26" cy="31" r="2.8" fill="#2C2A3A" />
          <circle cx="38" cy="31" r="2.8" fill="#2C2A3A" />
          {/* Orange duck bill */}
          <ellipse cx="32" cy="40" rx="11" ry="6" fill="#F59B33" stroke="#B86210" strokeWidth="2" />
        </>
      );
    case 'baymax':
      return (
        <>
          <ellipse cx="32" cy="34" rx="20" ry="16" fill="#FFFDF7" stroke="#B5C0CC" strokeWidth="2.4" />
          <line x1="23" y1="34" x2="41" y2="34" stroke="#2C2A3A" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="22" cy="34" r="3.4" fill="#2C2A3A" />
          <circle cx="42" cy="34" r="3.4" fill="#2C2A3A" />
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
        <ellipse cx="0" cy="-18" rx="18" ry="16" fill="#FFFDF7" stroke="#B5C0CC" strokeWidth="2.2" />
        <g transform="translate(-17 -56) scale(0.54)">{renderHead64(figure)}</g>
      </g>
    );
  }
  if (figure === 'donald') {
    return (
      <g>
        <ellipse cx="-6" cy="-4" rx="6" ry="3.5" fill="#F59B33" />
        <ellipse cx="6" cy="-4" rx="6" ry="3.5" fill="#F59B33" />
        <ellipse cx="0" cy="-18" rx="13" ry="12" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
        <polygon points="-5,-24 0,-21 -5,-18" fill="#EE5D5B" />
        <polygon points="5,-24 0,-21 5,-18" fill="#EE5D5B" />
        <g transform="translate(-17 -57) scale(0.54)">{renderHead64(figure)}</g>
      </g>
    );
  }

  const outfitColor: Record<Exclude<DisneyExtraType, 'baymax' | 'donald'>, string> = {
    flynn: '#2AA8A8',
    eric: '#4EA3E3',
    aladdin: '#9C62C9',
    kristoff: '#6E7A8A',
    charming: '#EE5D5B',
    belle: '#F7C948',
    jasmin: '#2AA8A8',
    moana: '#EE5D5B',
  };

  return (
    <g>
      <rect x="-8" y="-14" width="6.5" height="14" rx="3" fill="#3B3E4C" />
      <rect x="1.5" y="-14" width="6.5" height="14" rx="3" fill="#3B3E4C" />
      <path
        d="M-11 -32 L11 -32 L13 -13 L-13 -13 Z"
        fill={outfitColor[figure]}
        stroke="#2C2A3A"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <g transform="translate(-17 -58) scale(0.54)">{renderHead64(figure)}</g>
    </g>
  );
}
