import type { ReactNode } from 'react';
import type { FigureType } from '../types/game';

export type WorldFigureBType =
  | 'kpop-rumi'
  | 'kpop-mira'
  | 'kpop-zoey'
  | 'kpop-jinu'
  | 'kpop-derpy'
  | 'karls-karlchen'
  | 'karls-karla'
  | 'karls-poggy'
  | 'karls-hummi'
  | 'karls-raupi'
  | 'karls-knolli';

const WORLD_B_SET = new Set<string>([
  'kpop-rumi',
  'kpop-mira',
  'kpop-zoey',
  'kpop-jinu',
  'kpop-derpy',
  'karls-karlchen',
  'karls-karla',
  'karls-poggy',
  'karls-hummi',
  'karls-raupi',
  'karls-knolli',
]);

export function isWorldFigureB(figure: FigureType): figure is WorldFigureBType {
  return WORLD_B_SET.has(figure);
}

export const WORLD_B_CROWN_OFFSETS: Record<WorldFigureBType, number> = {
  'kpop-rumi': -60,
  'kpop-mira': -60,
  'kpop-zoey': -59,
  'kpop-jinu': -59,
  'kpop-derpy': -57,
  'karls-karlchen': -58,
  'karls-karla': -58,
  'karls-poggy': -56,
  'karls-hummi': -56,
  'karls-raupi': -56,
  'karls-knolli': -56,
};

function renderHead64(figure: WorldFigureBType): ReactNode {
  switch (figure) {
    /* -------------------- KPop Dämonen Hunter -------------------- */
    case 'kpop-rumi':
      return (
        <>
          {/* Purple long braid */}
          <path d="M40 24 Q52 34 48 50 Q42 48 40 36 Z" fill="#8C4CD6" stroke="#53238C" strokeWidth="2" />
          <circle cx="32" cy="33" r="16" fill="#FFE0C8" stroke="#B97B56" strokeWidth="2.2" />
          {/* Purple hair bangs */}
          <path d="M16 30 Q18 14 32 14 Q46 14 48 30 Q39 22 32 25 Q25 22 16 30 Z" fill="#9C62C9" stroke="#53238C" strokeWidth="2" />
          <circle cx="26" cy="33" r="2.7" fill="#2C2A3A" />
          <circle cx="38" cy="33" r="2.7" fill="#2C2A3A" />
          <circle cx="22" cy="37" r="2.5" fill="#FF9EBB" opacity="0.7" />
          <circle cx="42" cy="37" r="2.5" fill="#FF9EBB" opacity="0.7" />
          <path d="M28 40 Q32 43 36 40" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'kpop-mira':
      return (
        <>
          {/* Long pink hair */}
          <path d="M14 28 Q12 46 18 52 L22 34 Z" fill="#F05A94" stroke="#9C2654" strokeWidth="1.8" />
          <path d="M50 28 Q52 46 46 52 L42 34 Z" fill="#F05A94" stroke="#9C2654" strokeWidth="1.8" />
          <circle cx="32" cy="33" r="15.5" fill="#FFE0C8" stroke="#B97B56" strokeWidth="2.2" />
          <path d="M16 30 Q17 13 32 14 Q47 13 48 30 Q38 22 32 24 Q24 22 16 30 Z" fill="#FF6BA6" stroke="#9C2654" strokeWidth="2" />
          <circle cx="26" cy="33" r="2.7" fill="#2C2A3A" />
          <circle cx="38" cy="33" r="2.7" fill="#2C2A3A" />
          <path d="M28 40 Q32 42.5 36 40" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'kpop-zoey':
      return (
        <>
          {/* Twin buns */}
          <circle cx="17" cy="18" r="6.5" fill="#2C2A3A" />
          <circle cx="47" cy="18" r="6.5" fill="#2C2A3A" />
          <circle cx="32" cy="33" r="15.5" fill="#FFE0C8" stroke="#B97B56" strokeWidth="2.2" />
          <path d="M16 29 Q18 14 32 14 Q46 14 48 29 Q40 22 32 23 Q24 22 16 29 Z" fill="#2C2A3A" />
          <circle cx="26" cy="33" r="2.8" fill="#2C2A3A" />
          <circle cx="38" cy="33" r="2.8" fill="#2C2A3A" />
          <circle cx="22" cy="37" r="2.6" fill="#FF9EBB" opacity="0.7" />
          <circle cx="42" cy="37" r="2.6" fill="#FF9EBB" opacity="0.7" />
          <path d="M27 39 Q32 44 37 39" fill="none" stroke="#8C4B32" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'kpop-jinu':
      return (
        <>
          <circle cx="32" cy="34" r="15.5" fill="#FFE0C8" stroke="#B97B56" strokeWidth="2.2" />
          {/* Stylish dark idol hair */}
          <path d="M16 30 Q16 12 33 13 Q48 13 48 30 Q41 21 34 25 Q26 19 16 30 Z" fill="#242736" />
          <circle cx="26" cy="34" r="2.6" fill="#2C2A3A" />
          <circle cx="38" cy="34" r="2.6" fill="#2C2A3A" />
          {/* Star mic earpiece */}
          <circle cx="48" cy="36" r="2.8" fill="#4EA3E3" />
          <path d="M28 41 Q32 43 36 40" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'kpop-derpy':
      return (
        <>
          {/* Blue tiger spirit */}
          <circle cx="18" cy="18" r="6" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
          <circle cx="46" cy="18" r="6" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
          <ellipse cx="32" cy="34" rx="18" ry="15" fill="#5CB4F2" stroke="#246394" strokeWidth="2.4" />
          <path d="M28 19 L32 25 L36 19 M18 28 L23 30 M46 28 L41 30" stroke="#1E4B73" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="25" cy="31" r="4" fill="#F7C948" stroke="#246394" strokeWidth="1.4" />
          <circle cx="25" cy="31" r="1.8" fill="#2C2A3A" />
          <circle cx="39" cy="31" r="4" fill="#F7C948" stroke="#246394" strokeWidth="1.4" />
          <circle cx="39" cy="31" r="1.8" fill="#2C2A3A" />
          <ellipse cx="32" cy="39" rx="7" ry="5" fill="#E3F4FD" />
          <polygon points="30,36 34,36 32,39" fill="#EB68A0" />
        </>
      );

    /* -------------------- Karls Erdbeerhof & Karls Bande -------------------- */
    case 'karls-karlchen':
      return (
        <>
          {/* Red Strawberry Bear Karlchen */}
          <circle cx="17" cy="18" r="6.5" fill="#E63B3B" stroke="#991B1B" strokeWidth="2.2" />
          <circle cx="17" cy="18" r="3" fill="#FF9E9E" />
          <circle cx="47" cy="18" r="6.5" fill="#E63B3B" stroke="#991B1B" strokeWidth="2.2" />
          <circle cx="47" cy="18" r="3" fill="#FF9E9E" />
          <ellipse cx="32" cy="34" rx="18" ry="16" fill="#EE4B4B" stroke="#991B1B" strokeWidth="2.4" />
          <ellipse cx="32" cy="38" rx="9" ry="7" fill="#FFE0C8" />
          <ellipse cx="32" cy="36" rx="4" ry="2.8" fill="#2C2A3A" />
          <circle cx="25" cy="29" r="2.8" fill="#2C2A3A" />
          <circle cx="39" cy="29" r="2.8" fill="#2C2A3A" />
          <path d="M29 41 Q32 44 35 41" fill="none" stroke="#5A281A" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'karls-karla':
      return (
        <>
          {/* Little clever strawberry Karla */}
          <path d="M22 18 Q28 10 32 16 Q36 10 42 18 Q36 22 32 19 Q28 22 22 18 Z" fill="#58B970" stroke="#2D753E" strokeWidth="2" />
          <path d="M16 29 Q16 18 32 18 Q48 18 48 29 Q47 47 32 50 Q17 47 16 29 Z" fill="#EE4B4B" stroke="#991B1B" strokeWidth="2.4" />
          <circle cx="22" cy="24" r="1.3" fill="#F7C948" />
          <circle cx="42" cy="24" r="1.3" fill="#F7C948" />
          <circle cx="20" cy="38" r="1.3" fill="#F7C948" />
          <circle cx="44" cy="38" r="1.3" fill="#F7C948" />
          <circle cx="26" cy="31" r="2.8" fill="#2C2A3A" />
          <circle cx="38" cy="31" r="2.8" fill="#2C2A3A" />
          <circle cx="22" cy="35" r="2.6" fill="#FF9EB5" opacity="0.75" />
          <circle cx="42" cy="35" r="2.6" fill="#FF9EB5" opacity="0.75" />
          <path d="M28 38 Q32 42 36 38" fill="none" stroke="#FFFDF7" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'karls-poggy':
      return (
        <>
          {/* Prof. Poggy: Strawberry frog with glasses */}
          <circle cx="22" cy="20" r="7" fill="#58B970" stroke="#2D753E" strokeWidth="2.2" />
          <circle cx="42" cy="20" r="7" fill="#58B970" stroke="#2D753E" strokeWidth="2.2" />
          <ellipse cx="32" cy="35" rx="18" ry="14" fill="#63C77C" stroke="#2D753E" strokeWidth="2.4" />
          {/* Round glasses */}
          <circle cx="23" cy="23" r="5.5" fill="#FFF" stroke="#3B3E4C" strokeWidth="2" />
          <circle cx="41" cy="23" r="5.5" fill="#FFF" stroke="#3B3E4C" strokeWidth="2" />
          <line x1="28.5" y1="23" x2="35.5" y2="23" stroke="#3B3E4C" strokeWidth="2" />
          <circle cx="23" cy="23" r="2.2" fill="#2C2A3A" />
          <circle cx="41" cy="23" r="2.2" fill="#2C2A3A" />
          <path d="M23 37 Q32 43 41 37" fill="none" stroke="#2D753E" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    case 'karls-hummi':
      return (
        <>
          {/* Hummi the energetic bumblebee */}
          <ellipse cx="18" cy="20" rx="8" ry="5" transform="rotate(-25 18 20)" fill="#E3F4FD" stroke="#64BCE6" strokeWidth="2" />
          <ellipse cx="46" cy="20" rx="8" ry="5" transform="rotate(25 46 20)" fill="#E3F4FD" stroke="#64BCE6" strokeWidth="2" />
          <circle cx="32" cy="34" r="16" fill="#F7C948" stroke="#A67410" strokeWidth="2.4" />
          <path d="M26 18 L24 12 M38 18 L40 12" stroke="#2C2A3A" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="26" cy="32" r="2.8" fill="#2C2A3A" />
          <circle cx="38" cy="32" r="2.8" fill="#2C2A3A" />
          <path d="M27 39 Q32 43 37 39" fill="none" stroke="#5A3921" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'karls-raupi':
      return (
        <>
          {/* Raupi: stylish strawberry caterpillar */}
          <path d="M27 16 L24 10 M37 16 L40 10" stroke="#9C2654" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="10" r="2.5" fill="#F7C948" />
          <circle cx="40" cy="10" r="2.5" fill="#F7C948" />
          <circle cx="32" cy="33" r="16.5" fill="#F57A9E" stroke="#9C2654" strokeWidth="2.4" />
          <circle cx="26" cy="31" r="2.8" fill="#2C2A3A" />
          <circle cx="38" cy="31" r="2.8" fill="#2C2A3A" />
          <path d="M27 38 Q32 42 37 38" fill="none" stroke="#9C2654" strokeWidth="2" strokeLinecap="round" />
          <circle cx="21" cy="35" r="2.5" fill="#FFF" opacity="0.6" />
          <circle cx="43" cy="35" r="2.5" fill="#FFF" opacity="0.6" />
        </>
      );
    case 'karls-knolli':
      return (
        <>
          {/* Knolli: cool potato from the cellar */}
          <ellipse cx="32" cy="34" rx="17" ry="18" fill="#D9A76A" stroke="#8C5D2B" strokeWidth="2.4" />
          <circle cx="22" cy="24" r="2" fill="#B57E43" />
          <circle cx="41" cy="40" r="2.2" fill="#B57E43" />
          <path d="M29 16 Q32 10 36 15" fill="none" stroke="#58B970" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="26" cy="31" r="2.8" fill="#2C2A3A" />
          <circle cx="38" cy="31" r="2.8" fill="#2C2A3A" />
          <path d="M26 39 Q32 44 38 39" fill="none" stroke="#5A3921" strokeWidth="2.3" strokeLinecap="round" />
        </>
      );
  }
}

export function WorldFigureBAvatar({ figure }: { figure: WorldFigureBType }) {
  return renderHead64(figure);
}

export function WorldFigureBBody({ figure }: { figure: WorldFigureBType }) {
  switch (figure) {
    case 'kpop-rumi':
    case 'kpop-mira':
    case 'kpop-zoey':
    case 'kpop-jinu': {
      const outfit =
        figure === 'kpop-rumi'
          ? '#9C62C9'
          : figure === 'kpop-mira'
            ? '#EB68A0'
            : figure === 'kpop-zoey'
              ? '#4EA3E3'
              : '#2C2A3A';
      return (
        <g>
          <rect x="-8" y="-14" width="6.5" height="14" rx="3" fill="#2C2A3A" />
          <rect x="1.5" y="-14" width="6.5" height="14" rx="3" fill="#2C2A3A" />
          <path d="M-11 -32 L11 -32 L13 -13 L-13 -13 Z" fill={outfit} stroke="#2C2A3A" strokeWidth="1.8" strokeLinejoin="round" />
          {figure === 'kpop-rumi' && (
            <line x1="12" y1="-22" x2="22" y2="-38" stroke="#84D2F6" strokeWidth="3.5" strokeLinecap="round" />
          )}
          <g transform="translate(-17 -58) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    }
    case 'kpop-derpy':
      return (
        <g>
          <rect x="-10" y="-12" width="8" height="12" rx="3" fill="#4EA3E3" stroke="#246394" strokeWidth="1.8" />
          <rect x="2" y="-12" width="8" height="12" rx="3" fill="#4EA3E3" stroke="#246394" strokeWidth="1.8" />
          <ellipse cx="0" cy="-21" rx="13" ry="11" fill="#5CB4F2" stroke="#246394" strokeWidth="2" />
          <g transform="translate(-17 -55) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-karlchen':
      return (
        <g>
          <rect x="-10" y="-11" width="8" height="11" rx="3" fill="#EE4B4B" stroke="#991B1B" strokeWidth="1.8" />
          <rect x="2" y="-11" width="8" height="11" rx="3" fill="#EE4B4B" stroke="#991B1B" strokeWidth="1.8" />
          {/* Blue overalls */}
          <ellipse cx="0" cy="-20" rx="14" ry="12" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
          <circle cx="-5" cy="-23" r="1.8" fill="#F7C948" />
          <circle cx="5" cy="-23" r="1.8" fill="#F7C948" />
          <g transform="translate(-17 -56) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-karla':
      return (
        <g>
          <rect x="-8" y="-10" width="6.5" height="10" rx="3" fill="#58B970" stroke="#2D753E" strokeWidth="1.6" />
          <rect x="1.5" y="-10" width="6.5" height="10" rx="3" fill="#58B970" stroke="#2D753E" strokeWidth="1.6" />
          <ellipse cx="0" cy="-18" rx="12" ry="10" fill="#EE4B4B" stroke="#991B1B" strokeWidth="1.8" />
          <g transform="translate(-17 -56) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-poggy':
      return (
        <g>
          <ellipse cx="-8" cy="-4" rx="6" ry="3.5" fill="#58B970" stroke="#2D753E" strokeWidth="1.6" />
          <ellipse cx="8" cy="-4" rx="6" ry="3.5" fill="#58B970" stroke="#2D753E" strokeWidth="1.6" />
          <ellipse cx="0" cy="-18" rx="14" ry="12" fill="#FFFDF7" stroke="#2D753E" strokeWidth="2" />
          <g transform="translate(-17 -54) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-hummi':
      return (
        <g>
          <ellipse cx="0" cy="-18" rx="14" ry="11" fill="#F7C948" stroke="#A67410" strokeWidth="2" />
          <rect x="-12" y="-21" width="24" height="5" rx="2" fill="#2C2A3A" />
          <g transform="translate(-17 -54) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-raupi':
      return (
        <g>
          <circle cx="-10" cy="-10" r="8" fill="#58B970" stroke="#2D753E" strokeWidth="1.8" />
          <circle cx="0" cy="-15" r="9" fill="#F57A9E" stroke="#9C2654" strokeWidth="1.8" />
          <circle cx="10" cy="-10" r="8" fill="#F7C948" stroke="#A67410" strokeWidth="1.8" />
          <g transform="translate(-17 -54) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-knolli':
      return (
        <g>
          <ellipse cx="-7" cy="-4" rx="5.5" ry="3.5" fill="#8C5D2B" />
          <ellipse cx="7" cy="-4" rx="5.5" ry="3.5" fill="#8C5D2B" />
          <ellipse cx="0" cy="-18" rx="14" ry="12" fill="#D9A76A" stroke="#8C5D2B" strokeWidth="2" />
          <g transform="translate(-17 -54) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
  }
}
