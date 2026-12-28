import type { ReactNode } from 'react';
import type { FigureType } from '../types/game';

export type WorldFigureAType =
  | 'mc-steve'
  | 'mc-alex'
  | 'mc-creeper'
  | 'mc-enderman'
  | 'mc-pig'
  | 'dino-trex'
  | 'dino-triceratops'
  | 'dino-brachio'
  | 'dino-stego'
  | 'dino-raptor'
  | 'racer-flame'
  | 'racer-shark'
  | 'racer-monster'
  | 'moto-cross'
  | 'moto-neon';

const WORLD_A_SET = new Set<string>([
  'mc-steve',
  'mc-alex',
  'mc-creeper',
  'mc-enderman',
  'mc-pig',
  'dino-trex',
  'dino-triceratops',
  'dino-brachio',
  'dino-stego',
  'dino-raptor',
  'racer-flame',
  'racer-shark',
  'racer-monster',
  'moto-cross',
  'moto-neon',
]);

export function isWorldFigureA(figure: FigureType): figure is WorldFigureAType {
  return WORLD_A_SET.has(figure);
}

export const WORLD_A_CROWN_OFFSETS: Record<WorldFigureAType, number> = {
  'mc-steve': -58,
  'mc-alex': -58,
  'mc-creeper': -58,
  'mc-enderman': -62,
  'mc-pig': -50,
  'dino-trex': -58,
  'dino-triceratops': -56,
  'dino-brachio': -64,
  'dino-stego': -56,
  'dino-raptor': -58,
  'racer-flame': -46,
  'racer-shark': -50,
  'racer-monster': -54,
  'moto-cross': -52,
  'moto-neon': -50,
};

function renderHead64(figure: WorldFigureAType): ReactNode {
  switch (figure) {
    /* -------------------- Minecraft -------------------- */
    case 'mc-steve':
      return (
        <>
          <rect x="14" y="14" width="36" height="36" rx="4" fill="#E8B88A" stroke="#7A4C28" strokeWidth="2.4" />
          <path d="M14 14 H50 V24 H42 V20 H22 V24 H14 Z" fill="#5A3921" />
          <rect x="20" y="28" width="7" height="5" fill="#FFF" />
          <rect x="23" y="28" width="4" height="5" fill="#3D5AFE" />
          <rect x="37" y="28" width="7" height="5" fill="#FFF" />
          <rect x="37" y="28" width="4" height="5" fill="#3D5AFE" />
          <rect x="28" y="34" width="8" height="4" fill="#B97B56" />
          <rect x="24" y="40" width="16" height="6" fill="#6D4329" />
          <rect x="27" y="40" width="10" height="3" fill="#FFFDF7" />
        </>
      );
    case 'mc-alex':
      return (
        <>
          <rect x="14" y="14" width="36" height="36" rx="4" fill="#F2C8A0" stroke="#8C5832" strokeWidth="2.4" />
          <path d="M14 14 H50 V28 H44 V20 H20 V26 H14 Z" fill="#E26D2D" />
          <rect x="14" y="24" width="6" height="18" fill="#E26D2D" />
          <rect x="20" y="28" width="7" height="5" fill="#FFF" />
          <rect x="23" y="28" width="4" height="5" fill="#47A851" />
          <rect x="37" y="28" width="7" height="5" fill="#FFF" />
          <rect x="37" y="28" width="4" height="5" fill="#47A851" />
          <rect x="26" y="40" width="12" height="4" fill="#D4745E" />
        </>
      );
    case 'mc-creeper':
      return (
        <>
          <rect x="14" y="14" width="36" height="36" rx="4" fill="#58B970" stroke="#2D753E" strokeWidth="2.4" />
          <rect x="18" y="18" width="6" height="6" fill="#73CE88" opacity="0.7" />
          <rect x="38" y="20" width="6" height="6" fill="#3E9954" opacity="0.7" />
          <rect x="20" y="23" width="8" height="8" fill="#1F2421" />
          <rect x="36" y="23" width="8" height="8" fill="#1F2421" />
          <path d="M27 31 H37 V36 H41 V45 H36 V40 H28 V45 H23 V36 H27 Z" fill="#1F2421" />
        </>
      );
    case 'mc-enderman':
      return (
        <>
          <rect x="14" y="14" width="36" height="36" rx="4" fill="#22202B" stroke="#100F14" strokeWidth="2.4" />
          <rect x="17" y="29" width="11" height="5" fill="#E07BFF" />
          <rect x="20" y="29" width="5" height="5" fill="#F6D1FF" />
          <rect x="36" y="29" width="11" height="5" fill="#E07BFF" />
          <rect x="39" y="29" width="5" height="5" fill="#F6D1FF" />
        </>
      );
    case 'mc-pig':
      return (
        <>
          <rect x="14" y="15" width="36" height="34" rx="5" fill="#F8A5BC" stroke="#BC5C79" strokeWidth="2.4" />
          <rect x="16" y="26" width="5" height="5" fill="#2C2A3A" />
          <rect x="21" y="26" width="4" height="5" fill="#FFF" />
          <rect x="43" y="26" width="5" height="5" fill="#2C2A3A" />
          <rect x="39" y="26" width="4" height="5" fill="#FFF" />
          <rect x="23" y="32" width="18" height="12" rx="3" fill="#F484A3" stroke="#BC5C79" strokeWidth="2" />
          <rect x="26" y="35" width="4" height="6" fill="#9E3B57" />
          <rect x="34" y="35" width="4" height="6" fill="#9E3B57" />
        </>
      );

    /* -------------------- Dinosaurier -------------------- */
    case 'dino-trex':
      return (
        <>
          <path d="M16 32 Q16 14 35 14 Q50 14 52 26 Q52 34 38 35 L48 41 Q44 48 30 48 Q16 48 16 32 Z" fill="#58B970" stroke="#2D753E" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="36,34 39,39 42,34 45,39 48,34" fill="#FFFDF7" />
          <circle cx="32" cy="24" r="4" fill="#FFF" />
          <circle cx="33" cy="24" r="2.2" fill="#2C2A3A" />
          <circle cx="46" cy="22" r="1.8" fill="#2D753E" />
          <path d="M20 14 L23 10 L26 14 M28 13 L31 9 L34 13" fill="#3E9954" />
        </>
      );
    case 'dino-triceratops':
      return (
        <>
          <path d="M14 26 Q14 10 26 12 L28 18 L34 11 L38 18 L44 13 Q48 22 44 30 Z" fill="#D97A38" stroke="#8C4818" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="34" cy="34" rx="16" ry="13" fill="#F2944B" stroke="#8C4818" strokeWidth="2.4" />
          <path d="M36 22 L48 12 L42 25 Z" fill="#FFFDF7" stroke="#8C4818" strokeWidth="1.8" />
          <path d="M24 22 L32 10 L29 24 Z" fill="#FFFDF7" stroke="#8C4818" strokeWidth="1.8" />
          <path d="M46 31 L55 26 L48 36 Z" fill="#FFFDF7" stroke="#8C4818" strokeWidth="1.8" />
          <circle cx="36" cy="31" r="3.4" fill="#2C2A3A" />
          <circle cx="37" cy="30" r="1.2" fill="#FFF" />
        </>
      );
    case 'dino-brachio':
      return (
        <>
          <path d="M24 52 Q24 30 22 22 Q20 12 34 12 Q46 12 46 21 Q46 28 35 28 L34 52 Z" fill="#4EA3E3" stroke="#246394" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="29" cy="12" r="4" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
          <circle cx="35" cy="19" r="3.2" fill="#2C2A3A" />
          <circle cx="36" cy="18" r="1.1" fill="#FFF" />
          <path d="M34 24 Q40 26 43 23" fill="none" stroke="#246394" strokeWidth="2" strokeLinecap="round" />
          <circle cx="28" cy="38" r="2.8" fill="#82C7F7" />
        </>
      );
    case 'dino-stego':
      return (
        <>
          <polygon points="18,22 22,12 27,20" fill="#F28533" stroke="#8C4818" strokeWidth="1.8" />
          <polygon points="27,18 32,9 37,18" fill="#EE5D5B" stroke="#8C4818" strokeWidth="1.8" />
          <polygon points="36,20 42,12 45,22" fill="#F28533" stroke="#8C4818" strokeWidth="1.8" />
          <ellipse cx="32" cy="34" rx="18" ry="13" fill="#84C43D" stroke="#4D7D1A" strokeWidth="2.4" />
          <circle cx="39" cy="31" r="3.4" fill="#2C2A3A" />
          <circle cx="40" cy="30" r="1.2" fill="#FFF" />
          <path d="M38 39 Q43 41 47 38" fill="none" stroke="#4D7D1A" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'dino-raptor':
      return (
        <>
          <path d="M16 32 Q18 14 34 15 Q48 16 52 26 Q48 34 36 34 L46 40 Q42 46 28 45 Q16 44 16 32 Z" fill="#EE5D5B" stroke="#9E2B29" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M18 16 L24 11 L26 16 L32 11 L34 16" fill="#F7C948" />
          <circle cx="33" cy="23" r="3.8" fill="#FFF" />
          <circle cx="34" cy="23" r="2" fill="#2C2A3A" />
          <polygon points="36,33 39,37 42,33 45,37 48,33" fill="#FFFDF7" />
        </>
      );

    /* -------------------- Hot Wheels & Motorräder -------------------- */
    case 'racer-flame':
      return (
        <>
          <path d="M10 38 L14 25 L24 20 L40 20 L49 27 L54 34 L52 40 L10 40 Z" fill="#EE5D5B" stroke="#9E2B29" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M24 22 L38 22 L43 28 L20 28 Z" fill="#BCE8FC" stroke="#2C2A3A" strokeWidth="1.6" />
          <path d="M15 34 Q24 30 30 35 Q24 37 15 34 Z" fill="#F7C948" />
          <circle cx="20" cy="40" r="7" fill="#2C2A3A" stroke="#FFFDF7" strokeWidth="2" />
          <circle cx="20" cy="40" r="2.8" fill="#F7C948" />
          <circle cx="44" cy="40" r="7" fill="#2C2A3A" stroke="#FFFDF7" strokeWidth="2" />
          <circle cx="44" cy="40" r="2.8" fill="#F7C948" />
        </>
      );
    case 'racer-shark':
      return (
        <>
          <path d="M28 13 L35 23 L24 23 Z" fill="#2A76B0" stroke="#18476E" strokeWidth="2" strokeLinejoin="round" />
          <path d="M10 37 L15 24 L36 22 L53 31 L50 40 L10 40 Z" fill="#4EA3E3" stroke="#18476E" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="40,34 43,38 46,34 49,38 52,34" fill="#FFFDF7" />
          <circle cx="38" cy="28" r="3" fill="#F7C948" />
          <circle cx="20" cy="40" r="7" fill="#2C2A3A" stroke="#FFFDF7" strokeWidth="2" />
          <circle cx="44" cy="40" r="7" fill="#2C2A3A" stroke="#FFFDF7" strokeWidth="2" />
        </>
      );
    case 'racer-monster':
      return (
        <>
          <path d="M14 28 L18 16 L38 16 L46 23 L50 30 L14 30 Z" fill="#58B970" stroke="#2D753E" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="22" y="18" width="14" height="7" rx="2" fill="#BCE8FC" stroke="#2D753E" strokeWidth="1.5" />
          <path d="M18 26 L26 22 L32 27" fill="none" stroke="#F7C948" strokeWidth="3" strokeLinecap="round" />
          <circle cx="20" cy="39" r="10.5" fill="#2C2A3A" stroke="#F7C948" strokeWidth="2.2" />
          <circle cx="20" cy="39" r="4.2" fill="#8592A3" />
          <circle cx="44" cy="39" r="10.5" fill="#2C2A3A" stroke="#F7C948" strokeWidth="2.2" />
          <circle cx="44" cy="39" r="4.2" fill="#8592A3" />
        </>
      );
    case 'moto-cross':
      return (
        <>
          <circle cx="17" cy="40" r="9" fill="none" stroke="#2C2A3A" strokeWidth="4.5" />
          <circle cx="47" cy="40" r="9" fill="none" stroke="#2C2A3A" strokeWidth="4.5" />
          <path d="M17 40 L28 28 L39 28 L47 40" fill="none" stroke="#5B6778" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M14 28 L28 25 L38 18 L46 24 L36 30 Z" fill="#F28533" stroke="#A64D14" strokeWidth="2" strokeLinejoin="round" />
          <line x1="37" y1="14" x2="43" y2="14" stroke="#2C2A3A" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case 'moto-neon':
      return (
        <>
          <circle cx="17" cy="40" r="9" fill="none" stroke="#9C62C9" strokeWidth="4.5" />
          <circle cx="47" cy="40" r="9" fill="none" stroke="#9C62C9" strokeWidth="4.5" />
          <path d="M12 31 Q26 22 44 20 L51 30 L34 36 L16 35 Z" fill="#9C62C9" stroke="#5E2D85" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M35 20 L45 16 L49 23 Z" fill="#BCE8FC" />
          <path d="M22 30 L38 26" stroke="#F7C948" strokeWidth="3" strokeLinecap="round" />
        </>
      );
  }
}

export function WorldFigureAAvatar({ figure }: { figure: WorldFigureAType }) {
  return renderHead64(figure);
}

export function WorldFigureABody({ figure }: { figure: WorldFigureAType }) {
  switch (figure) {
    case 'mc-steve':
      return (
        <g>
          <rect x="-10" y="-16" width="9" height="16" fill="#3949AB" stroke="#1F296E" strokeWidth="1.8" />
          <rect x="1" y="-16" width="9" height="16" fill="#3949AB" stroke="#1F296E" strokeWidth="1.8" />
          <rect x="-11" y="-34" width="22" height="19" fill="#29B6F6" stroke="#0277BD" strokeWidth="1.8" />
          <rect x="-17" y="-34" width="6" height="16" fill="#E8B88A" stroke="#7A4C28" strokeWidth="1.5" />
          <rect x="11" y="-34" width="6" height="16" fill="#E8B88A" stroke="#7A4C28" strokeWidth="1.5" />
          <g transform="translate(-17 -57) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'mc-alex':
      return (
        <g>
          <rect x="-10" y="-16" width="9" height="16" fill="#5D4037" stroke="#3E2723" strokeWidth="1.8" />
          <rect x="1" y="-16" width="9" height="16" fill="#5D4037" stroke="#3E2723" strokeWidth="1.8" />
          <rect x="-11" y="-34" width="22" height="19" fill="#66BB6A" stroke="#2E7D32" strokeWidth="1.8" />
          <rect x="-17" y="-34" width="6" height="16" fill="#F2C8A0" stroke="#8C5832" strokeWidth="1.5" />
          <rect x="11" y="-34" width="6" height="16" fill="#F2C8A0" stroke="#8C5832" strokeWidth="1.5" />
          <g transform="translate(-17 -57) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'mc-creeper':
      return (
        <g>
          <rect x="-12" y="-11" width="9" height="11" fill="#46A65C" stroke="#2D753E" strokeWidth="1.8" />
          <rect x="3" y="-11" width="9" height="11" fill="#46A65C" stroke="#2D753E" strokeWidth="1.8" />
          <rect x="-10" y="-34" width="20" height="24" fill="#58B970" stroke="#2D753E" strokeWidth="2" />
          <g transform="translate(-17 -57) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'mc-enderman':
      return (
        <g>
          <rect x="-8" y="-22" width="5" height="22" fill="#22202B" />
          <rect x="3" y="-22" width="5" height="22" fill="#22202B" />
          <rect x="-9" y="-40" width="18" height="19" fill="#22202B" stroke="#100F14" strokeWidth="1.6" />
          <rect x="-14" y="-40" width="4" height="20" fill="#22202B" />
          <rect x="10" y="-40" width="4" height="20" fill="#22202B" />
          <g transform="translate(-17 -62) scale(0.54)">{renderHead64(figure)}</g>
        </g>
      );
    case 'mc-pig':
      return (
        <g>
          <rect x="-13" y="-10" width="8" height="10" fill="#F484A3" stroke="#BC5C79" strokeWidth="1.6" />
          <rect x="5" y="-10" width="8" height="10" fill="#F484A3" stroke="#BC5C79" strokeWidth="1.6" />
          <rect x="-15" y="-28" width="30" height="20" rx="3" fill="#F8A5BC" stroke="#BC5C79" strokeWidth="2" />
          <g transform="translate(-16 -49) scale(0.52)">{renderHead64(figure)}</g>
        </g>
      );
    case 'dino-trex':
    case 'dino-triceratops':
    case 'dino-stego':
    case 'dino-raptor': {
      const fill =
        figure === 'dino-trex'
          ? '#58B970'
          : figure === 'dino-triceratops'
            ? '#F2944B'
            : figure === 'dino-stego'
              ? '#84C43D'
              : '#EE5D5B';
      const stroke =
        figure === 'dino-trex'
          ? '#2D753E'
          : figure === 'dino-triceratops'
            ? '#8C4818'
            : figure === 'dino-stego'
              ? '#4D7D1A'
              : '#9E2B29';
      return (
        <g>
          <path d="M-12 -10 Q-24 -8 -22 -18 Q-14 -14 -8 -16 Z" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <rect x="-10" y="-11" width="8" height="11" rx="3" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <rect x="2" y="-11" width="8" height="11" rx="3" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <ellipse cx="0" cy="-21" rx="14" ry="13" fill={fill} stroke={stroke} strokeWidth="2" />
          <g transform="translate(-18 -56) scale(0.56)">{renderHead64(figure)}</g>
        </g>
      );
    }
    case 'dino-brachio':
      return (
        <g>
          <rect x="-11" y="-12" width="8" height="12" rx="3" fill="#4EA3E3" stroke="#246394" strokeWidth="1.8" />
          <rect x="3" y="-12" width="8" height="12" rx="3" fill="#4EA3E3" stroke="#246394" strokeWidth="1.8" />
          <ellipse cx="-1" cy="-22" rx="15" ry="12" fill="#4EA3E3" stroke="#246394" strokeWidth="2" />
          <g transform="translate(-16 -62) scale(0.58)">{renderHead64(figure)}</g>
        </g>
      );
    case 'racer-flame':
    case 'racer-shark':
    case 'racer-monster':
    case 'moto-cross':
    case 'moto-neon':
      return (
        <g transform="translate(-25 -46) scale(0.78)">{renderHead64(figure)}</g>
      );
  }
}
