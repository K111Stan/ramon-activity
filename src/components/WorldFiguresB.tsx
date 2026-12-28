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
  'kpop-rumi': -62,
  'kpop-mira': -62,
  'kpop-zoey': -61,
  'kpop-jinu': -61,
  'kpop-derpy': -59,
  'karls-karlchen': -60,
  'karls-karla': -60,
  'karls-poggy': -58,
  'karls-hummi': -58,
  'karls-raupi': -58,
  'karls-knolli': -58,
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
      <ellipse cx={cx} cy={cy} rx="3.4" ry="4" fill="#FFFFFF" stroke={EYE_INK} strokeWidth="1.2" />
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

function renderHead64(figure: WorldFigureBType): ReactNode {
  switch (figure) {
    /* -------------------- KPop Dämonen Hunter -------------------- */
    case 'kpop-rumi':
      return (
        <>
          {/* Long purple braid with neon highlight */}
          <path d="M40 24 Q54 34 48 52 Q41 49 39 36 Z" fill="#8C4CD6" stroke="#53238C" strokeWidth="2" />
          <path d="M43 29 Q48 37 46 46" fill="none" stroke="#C796FF" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16.5" cy="34" r="3.2" fill="#F5C5A3" stroke="#B97B56" strokeWidth="1.4" />
          <ellipse cx="32" cy="33.5" rx="15" ry="15.8" fill="#FFE0C8" stroke="#B97B56" strokeWidth="2" />
          {/* Purple hair bangs + star hairpin */}
          <path
            d="M15.5 30.5 Q17.5 13.5 32 13.5 Q46.5 13.5 48.5 30.5 Q39 21.5 32 25 Q24.5 21.5 15.5 30.5 Z"
            fill="#9C62C9"
            stroke="#53238C"
            strokeWidth="1.8"
          />
          <path d="M21 18 Q31 14.5 41 18.5" fill="none" stroke="#D1A6F5" strokeWidth="2" strokeLinecap="round" />
          <circle cx="21" cy="23.5" r="2.6" fill="#F7C948" stroke="#FFFDF7" strokeWidth="1" />
          <ExpressiveEye cx={26} cy={33} iris="#7D3C98" lashes />
          <ExpressiveEye cx={38} cy={33} iris="#7D3C98" lashes />
          <ellipse cx="21.5" cy="37.8" rx="2.6" ry="1.8" fill="#FF9EBB" opacity="0.7" />
          <ellipse cx="42.5" cy="37.8" rx="2.6" ry="1.8" fill="#FF9EBB" opacity="0.7" />
          <path d="M28 40.5 Q32 43.8 36 40.5" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'kpop-mira':
      return (
        <>
          {/* Long flowing pink idol hair */}
          <path d="M13 28 Q11 47 18 53 L22 34 Z" fill="#F05A94" stroke="#9C2654" strokeWidth="1.8" />
          <path d="M51 28 Q53 47 46 53 L42 34 Z" fill="#F05A94" stroke="#9C2654" strokeWidth="1.8" />
          <ellipse cx="32" cy="33.5" rx="15" ry="15.5" fill="#FFE0C8" stroke="#B97B56" strokeWidth="2" />
          <path
            d="M15.5 30.5 Q16.5 13 32 13.5 Q47.5 13 48.5 30.5 Q38.5 22 32 24.5 Q24 22 15.5 30.5 Z"
            fill="#FF6BA6"
            stroke="#9C2654"
            strokeWidth="1.8"
          />
          <path d="M21 17.5 Q32 14 43 18" fill="none" stroke="#FFA8CC" strokeWidth="2" strokeLinecap="round" />
          <ExpressiveEye cx={26} cy={33} iris="#C23E78" lashes />
          <ExpressiveEye cx={38} cy={33} iris="#C23E78" lashes />
          <ellipse cx="21.5" cy="37.8" rx="2.6" ry="1.8" fill="#FF9EBB" opacity="0.65" />
          <ellipse cx="42.5" cy="37.8" rx="2.6" ry="1.8" fill="#FF9EBB" opacity="0.65" />
          <path d="M28 40.5 Q32 43.2 36 40.5" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'kpop-zoey':
      return (
        <>
          {/* Twin buns with ribbons */}
          <circle cx="17" cy="17.5" r="6.8" fill="#2C2A3A" stroke="#14131C" strokeWidth="1.6" />
          <circle cx="47" cy="17.5" r="6.8" fill="#2C2A3A" stroke="#14131C" strokeWidth="1.6" />
          <circle cx="19" cy="21" r="2.3" fill="#4EA3E3" />
          <circle cx="45" cy="21" r="2.3" fill="#4EA3E3" />
          <ellipse cx="32" cy="33.5" rx="15" ry="15.5" fill="#FFE0C8" stroke="#B97B56" strokeWidth="2" />
          <path d="M16 29.5 Q18 14 32 14 Q46 14 48 29.5 Q40 22 32 23.5 Q24 22 16 29.5 Z" fill="#2C2A3A" />
          <path d="M22 18 Q32 15 42 18" fill="none" stroke="#53506B" strokeWidth="1.8" strokeLinecap="round" />
          <ExpressiveEye cx={26} cy={33} iris="#3B5998" lashes />
          <ExpressiveEye cx={38} cy={33} iris="#3B5998" lashes />
          <ellipse cx="21.5" cy="37.8" rx="2.7" ry="1.8" fill="#FF9EBB" opacity="0.72" />
          <ellipse cx="42.5" cy="37.8" rx="2.7" ry="1.8" fill="#FF9EBB" opacity="0.72" />
          <path d="M27 39.5 Q32 44.5 37 39.5" fill="none" stroke="#8C4B32" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'kpop-jinu':
      return (
        <>
          <circle cx="16.5" cy="34.5" r="3.4" fill="#F5C5A3" stroke="#B97B56" strokeWidth="1.5" />
          <circle cx="47.5" cy="34.5" r="3.4" fill="#F5C5A3" stroke="#B97B56" strokeWidth="1.5" />
          <ellipse cx="32" cy="34" rx="15" ry="15.6" fill="#FFE0C8" stroke="#B97B56" strokeWidth="2" />
          {/* Stylish dark idol hair */}
          <path
            d="M15.5 30.5 Q16 12 33 12.5 Q48.5 13 48.5 30.5 Q41 21 34 25 Q26 19 15.5 30.5 Z"
            fill="#242736"
            stroke="#13151F"
            strokeWidth="1.5"
          />
          <path d="M21 17.5 Q32 14 42 18" fill="none" stroke="#4D5475" strokeWidth="1.9" strokeLinecap="round" />
          <ExpressiveEye cx={26} cy={33.5} iris="#394457" />
          <ExpressiveEye cx={38} cy={33.5} iris="#394457" />
          {/* Star mic earpiece + mic */}
          <circle cx="48" cy="36" r="3" fill="#4EA3E3" stroke="#FFFDF7" strokeWidth="1.2" />
          <path d="M48 38.5 Q45 43 38 42.5" fill="none" stroke="#4EA3E3" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M28 41 Q32 43.8 36 40.5" fill="none" stroke="#8C4B32" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'kpop-derpy':
      return (
        <>
          {/* Blue tiger spirit with inner ears, stripes & glowing golden eyes */}
          <circle cx="17.5" cy="18" r="6.5" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
          <circle cx="17.5" cy="18" r="3.2" fill="#9BD4FA" />
          <circle cx="46.5" cy="18" r="6.5" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
          <circle cx="46.5" cy="18" r="3.2" fill="#9BD4FA" />
          <ellipse cx="32" cy="34.5" rx="18" ry="15.5" fill="#5CB4F2" stroke="#246394" strokeWidth="2.4" />
          <path d="M27 19.5 L32 25.5 L37 19.5 M17 28 L23 30 M47 28 L41 30" stroke="#1E4B73" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="25" cy="31" r="4.4" fill="#F7C948" stroke="#246394" strokeWidth="1.5" />
          <circle cx="25" cy="31" r="2" fill="#2C2A3A" />
          <circle cx="25.9" cy="29.9" r="0.9" fill="#FFFFFF" />
          <circle cx="39" cy="31" r="4.4" fill="#F7C948" stroke="#246394" strokeWidth="1.5" />
          <circle cx="39" cy="31" r="2" fill="#2C2A3A" />
          <circle cx="39.9" cy="29.9" r="0.9" fill="#FFFFFF" />
          <ellipse cx="32" cy="40" rx="7.8" ry="5.5" fill="#E3F4FD" stroke="#85C7F2" strokeWidth="1.2" />
          <polygon points="29.5,36.5 34.5,36.5 32,40" fill="#EB68A0" />
          <path d="M28 42 Q32 45 36 42" fill="none" stroke="#1E4B73" strokeWidth="1.8" strokeLinecap="round" />
        </>
      );

    /* -------------------- Karls Erdbeerhof & Karls Bande -------------------- */
    case 'karls-karlchen':
      return (
        <>
          {/* Red Strawberry Bear Karlchen with leaf crown */}
          <circle cx="17" cy="18" r="6.8" fill="#E63B3B" stroke="#991B1B" strokeWidth="2.2" />
          <circle cx="17" cy="18" r="3.2" fill="#FF9E9E" />
          <circle cx="47" cy="18" r="6.8" fill="#E63B3B" stroke="#991B1B" strokeWidth="2.2" />
          <circle cx="47" cy="18" r="3.2" fill="#FF9E9E" />
          <ellipse cx="32" cy="34.5" rx="18" ry="16" fill="#EE4B4B" stroke="#991B1B" strokeWidth="2.4" />
          {/* Strawberry leaf tuft */}
          <path d="M24 19 Q28 12 32 17 Q36 12 40 19 Q35 22 32 20 Q29 22 24 19 Z" fill="#58B970" stroke="#2D753E" strokeWidth="1.6" />
          <ellipse cx="32" cy="38.5" rx="9.5" ry="7.2" fill="#FFE0C8" stroke="#D99B72" strokeWidth="1.2" />
          <ellipse cx="32" cy="36" rx="4.2" ry="2.8" fill="#2C2A3A" />
          <ellipse cx="31" cy="35.1" rx="1.3" ry="0.7" fill="#FFFFFF" opacity="0.65" />
          <ExpressiveEye cx={25} cy={29.2} iris="#4A3628" />
          <ExpressiveEye cx={39} cy={29.2} iris="#4A3628" />
          <path d="M28.5 41.5 Q32 44.8 35.5 41.5" fill="none" stroke="#5A281A" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'karls-karla':
      return (
        <>
          {/* Clever strawberry Karla with leafy bow & golden seeds */}
          <path d="M21 18 Q28 9 32 16 Q36 9 43 18 Q36 22 32 19 Q28 22 21 18 Z" fill="#58B970" stroke="#2D753E" strokeWidth="2" />
          <path d="M16 29.5 Q16 18 32 18 Q48 18 48 29.5 Q47 47.5 32 50.5 Q17 47.5 16 29.5 Z" fill="#EE4B4B" stroke="#991B1B" strokeWidth="2.4" />
          <circle cx="22" cy="24.5" r="1.4" fill="#F7C948" />
          <circle cx="42" cy="24.5" r="1.4" fill="#F7C948" />
          <circle cx="20" cy="38.5" r="1.4" fill="#F7C948" />
          <circle cx="44" cy="38.5" r="1.4" fill="#F7C948" />
          <circle cx="32" cy="44" r="1.4" fill="#F7C948" />
          <ExpressiveEye cx={26} cy={31} iris="#4A3628" lashes />
          <ExpressiveEye cx={38} cy={31} iris="#4A3628" lashes />
          <ellipse cx="21.5" cy="35.8" rx="2.7" ry="1.8" fill="#FF9EB5" opacity="0.8" />
          <ellipse cx="42.5" cy="35.8" rx="2.7" ry="1.8" fill="#FF9EB5" opacity="0.8" />
          <path d="M27.5 38.8 Q32 43 36.5 38.8" fill="none" stroke="#FFFDF7" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'karls-poggy':
      return (
        <>
          {/* Prof. Poggy: Strawberry frog with glasses & expressive pupils */}
          <circle cx="22" cy="20" r="7.2" fill="#58B970" stroke="#2D753E" strokeWidth="2.2" />
          <circle cx="42" cy="20" r="7.2" fill="#58B970" stroke="#2D753E" strokeWidth="2.2" />
          <ellipse cx="32" cy="35.5" rx="18" ry="14" fill="#63C77C" stroke="#2D753E" strokeWidth="2.4" />
          <ellipse cx="32" cy="41.5" rx="12" ry="6" fill="#B6EBC3" />
          <circle cx="23" cy="22.5" r="5.6" fill="#FFFFFF" stroke="#3B3E4C" strokeWidth="2" />
          <circle cx="41" cy="22.5" r="5.6" fill="#FFFFFF" stroke="#3B3E4C" strokeWidth="2" />
          <line x1="28.6" y1="22.5" x2="35.4" y2="22.5" stroke="#3B3E4C" strokeWidth="2" />
          <circle cx="23" cy="22.5" r="2.4" fill="#2C2A3A" />
          <circle cx="23.8" cy="21.5" r="0.9" fill="#FFFFFF" />
          <circle cx="41" cy="22.5" r="2.4" fill="#2C2A3A" />
          <circle cx="41.8" cy="21.5" r="0.9" fill="#FFFFFF" />
          <circle cx="21" cy="35.5" r="2.6" fill="#FF9EB5" opacity="0.65" />
          <circle cx="43" cy="35.5" r="2.6" fill="#FF9EB5" opacity="0.65" />
          <path d="M23 37.5 Q32 43.5 41 37.5" fill="none" stroke="#2D753E" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    case 'karls-hummi':
      return (
        <>
          {/* Hummi the energetic bumblebee with double wings & antennae */}
          <ellipse cx="17" cy="20" rx="8.5" ry="5.2" transform="rotate(-25 17 20)" fill="#E3F4FD" stroke="#64BCE6" strokeWidth="2" />
          <ellipse cx="47" cy="20" rx="8.5" ry="5.2" transform="rotate(25 47 20)" fill="#E3F4FD" stroke="#64BCE6" strokeWidth="2" />
          <circle cx="32" cy="34.5" r="16" fill="#F7C948" stroke="#A67410" strokeWidth="2.4" />
          <path d="M26 18.5 L23.5 11.5 M38 18.5 L40.5 11.5" stroke="#2C2A3A" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="23.5" cy="11.5" r="2" fill="#2C2A3A" />
          <circle cx="40.5" cy="11.5" r="2" fill="#2C2A3A" />
          <ExpressiveEye cx={26} cy={32.5} iris="#5A3921" />
          <ExpressiveEye cx={38} cy={32.5} iris="#5A3921" />
          <ellipse cx="21.5" cy="37" rx="2.5" ry="1.7" fill="#FF9EB5" opacity="0.7" />
          <ellipse cx="42.5" cy="37" rx="2.5" ry="1.7" fill="#FF9EB5" opacity="0.7" />
          <path d="M27 39.5 Q32 43.8 37 39.5" fill="none" stroke="#5A3921" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'karls-raupi':
      return (
        <>
          {/* Raupi: stylish strawberry caterpillar */}
          <path d="M27 16.5 L24 9.5 M37 16.5 L40 9.5" stroke="#9C2654" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="9.5" r="2.6" fill="#F7C948" stroke="#9C2654" strokeWidth="1.2" />
          <circle cx="40" cy="9.5" r="2.6" fill="#F7C948" stroke="#9C2654" strokeWidth="1.2" />
          <circle cx="32" cy="33.5" r="16.5" fill="#F57A9E" stroke="#9C2654" strokeWidth="2.4" />
          <ExpressiveEye cx={26} cy={31.5} iris="#6A358C" lashes />
          <ExpressiveEye cx={38} cy={31.5} iris="#6A358C" lashes />
          <ellipse cx="21" cy="36" rx="2.6" ry="1.8" fill="#FFFFFF" opacity="0.65" />
          <ellipse cx="43" cy="36" rx="2.6" ry="1.8" fill="#FFFFFF" opacity="0.65" />
          <path d="M27 39 Q32 43 37 39" fill="none" stroke="#9C2654" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'karls-knolli':
      return (
        <>
          {/* Knolli: cool potato with sprout & expressive eyes */}
          <ellipse cx="32" cy="34.5" rx="17" ry="18" fill="#D9A76A" stroke="#8C5D2B" strokeWidth="2.4" />
          <circle cx="22" cy="23.5" r="2" fill="#B57E43" />
          <circle cx="42" cy="40.5" r="2.2" fill="#B57E43" />
          <path d="M29 16.5 Q32 10 36 15.5" fill="none" stroke="#58B970" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="35.5" cy="14" rx="3" ry="1.6" fill="#58B970" />
          <ExpressiveEye cx={26} cy={31.5} iris="#5A3921" />
          <ExpressiveEye cx={38} cy={31.5} iris="#5A3921" />
          <ellipse cx="21.5" cy="36.2" rx="2.5" ry="1.7" fill="#FF9EB5" opacity="0.6" />
          <ellipse cx="42.5" cy="36.2" rx="2.5" ry="1.7" fill="#FF9EB5" opacity="0.6" />
          <path d="M26.5 39.5 Q32 44.5 37.5 39.5" fill="none" stroke="#5A3921" strokeWidth="2.3" strokeLinecap="round" />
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
          {/* Stage boots & jacket with metallic belt + lapel */}
          <rect x="-8" y="-14" width="6.5" height="14" rx="3" fill="#2C2A3A" />
          <rect x="1.5" y="-14" width="6.5" height="14" rx="3" fill="#2C2A3A" />
          <rect x="-8.5" y="-4" width="7" height="4" rx="1.5" fill="#181924" />
          <rect x="1.5" y="-4" width="7" height="4" rx="1.5" fill="#181924" />
          <path d="M-11 -32 L11 -32 L13 -13 L-13 -13 Z" fill={outfit} stroke="#2C2A3A" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M-5 -32 L0 -23 L5 -32" fill="none" stroke="#FFFDF7" strokeWidth="2" strokeLinejoin="round" />
          <rect x="-12" y="-17.5" width="24" height="3.2" rx="1.4" fill="#F7C948" />
          {figure === 'kpop-rumi' && (
            <line x1="12" y1="-22" x2="22" y2="-38" stroke="#84D2F6" strokeWidth="3.5" strokeLinecap="round" />
          )}
          <g transform="translate(-17 -59) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    }
    case 'kpop-derpy':
      return (
        <g>
          <path d="M11 -16 Q21 -22 18 -30" fill="none" stroke="#4EA3E3" strokeWidth="4" strokeLinecap="round" />
          <rect x="-10" y="-12" width="8" height="12" rx="3" fill="#4EA3E3" stroke="#246394" strokeWidth="1.8" />
          <rect x="2" y="-12" width="8" height="12" rx="3" fill="#4EA3E3" stroke="#246394" strokeWidth="1.8" />
          <ellipse cx="0" cy="-21" rx="13.5" ry="11.5" fill="#5CB4F2" stroke="#246394" strokeWidth="2" />
          <ellipse cx="0" cy="-20" rx="7" ry="7.5" fill="#E3F4FD" />
          <g transform="translate(-17 -56) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-karlchen':
      return (
        <g>
          <rect x="-10" y="-11" width="8" height="11" rx="3" fill="#EE4B4B" stroke="#991B1B" strokeWidth="1.8" />
          <rect x="2" y="-11" width="8" height="11" rx="3" fill="#EE4B4B" stroke="#991B1B" strokeWidth="1.8" />
          {/* Blue denim overalls with pocket & gold buttons */}
          <ellipse cx="0" cy="-20" rx="14" ry="12" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
          <rect x="-7" y="-26" width="14" height="10" rx="2" fill="#2E7CB8" />
          <circle cx="-5" cy="-24" r="1.9" fill="#F7C948" />
          <circle cx="5" cy="-24" r="1.9" fill="#F7C948" />
          <g transform="translate(-17 -57) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-karla':
      return (
        <g>
          <rect x="-8" y="-10" width="6.5" height="10" rx="3" fill="#58B970" stroke="#2D753E" strokeWidth="1.6" />
          <rect x="1.5" y="-10" width="6.5" height="10" rx="3" fill="#58B970" stroke="#2D753E" strokeWidth="1.6" />
          <ellipse cx="0" cy="-18" rx="12" ry="10" fill="#EE4B4B" stroke="#991B1B" strokeWidth="1.8" />
          <path d="M-8 -25 L0 -20 L8 -25" fill="none" stroke="#58B970" strokeWidth="2.4" strokeLinecap="round" />
          <g transform="translate(-17 -57) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-poggy':
      return (
        <g>
          <ellipse cx="-8" cy="-4" rx="6" ry="3.5" fill="#58B970" stroke="#2D753E" strokeWidth="1.6" />
          <ellipse cx="8" cy="-4" rx="6" ry="3.5" fill="#58B970" stroke="#2D753E" strokeWidth="1.6" />
          {/* Professor lab coat + red bow tie */}
          <ellipse cx="0" cy="-18" rx="14" ry="12" fill="#FFFDF7" stroke="#2D753E" strokeWidth="2" />
          <line x1="0" y1="-26" x2="0" y2="-8" stroke="#CBD5E1" strokeWidth="1.6" />
          <polygon points="-4,-27 0,-25 -4,-23" fill="#EE4B4B" />
          <polygon points="4,-27 0,-25 4,-23" fill="#EE4B4B" />
          <g transform="translate(-17 -55) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-hummi':
      return (
        <g>
          <ellipse cx="-14" cy="-22" rx="7" ry="4" transform="rotate(-25 -14 -22)" fill="#E3F4FD" stroke="#64BCE6" strokeWidth="1.6" />
          <ellipse cx="14" cy="-22" rx="7" ry="4" transform="rotate(25 14 -22)" fill="#E3F4FD" stroke="#64BCE6" strokeWidth="1.6" />
          <ellipse cx="0" cy="-18" rx="14" ry="11" fill="#F7C948" stroke="#A67410" strokeWidth="2" />
          <rect x="-12" y="-21" width="24" height="5" rx="2" fill="#2C2A3A" />
          <g transform="translate(-17 -55) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-raupi':
      return (
        <g>
          <circle cx="-10" cy="-10" r="8" fill="#58B970" stroke="#2D753E" strokeWidth="1.8" />
          <circle cx="0" cy="-15" r="9" fill="#F57A9E" stroke="#9C2654" strokeWidth="1.8" />
          <circle cx="10" cy="-10" r="8" fill="#F7C948" stroke="#A67410" strokeWidth="1.8" />
          <circle cx="-10" cy="-11" r="2" fill="#FFFDF7" opacity="0.7" />
          <circle cx="10" cy="-11" r="2" fill="#FFFDF7" opacity="0.7" />
          <g transform="translate(-17 -55) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'karls-knolli':
      return (
        <g>
          <ellipse cx="-7" cy="-4" rx="5.5" ry="3.5" fill="#8C5D2B" />
          <ellipse cx="7" cy="-4" rx="5.5" ry="3.5" fill="#8C5D2B" />
          <ellipse cx="0" cy="-18" rx="14" ry="12" fill="#D9A76A" stroke="#8C5D2B" strokeWidth="2" />
          <rect x="-12" y="-20" width="24" height="4" rx="1.5" fill="#58B970" />
          <g transform="translate(-17 -55) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
  }
}
