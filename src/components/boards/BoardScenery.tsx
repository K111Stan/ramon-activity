import type { ReactNode } from 'react';
import { BOARD_THEME_MAP, type BoardThemeMeta } from '../../data/boards';
import type { BoardTheme } from '../../types/game';

/* ==========================================================================
   Fantasie-Activity — Themed board scenery
   All artwork is original & generic (castle, ice palace, reef, candy house,
   arena) — inspired by the moods of the themes, not copies of any scene.
   ========================================================================== */

interface Point {
  x: number;
  y: number;
}

interface ThemePalette {
  bg: [string, string, string];
  glow: string;
  hills: [string, string, string, string];
  trail: [string, string, string];
  dash: string;
}

const PALETTES: Record<BoardTheme, ThemePalette> = {
  meadow: {
    bg: ['#DFF4DC', '#E9F6E5', '#D4ECCC'],
    glow: '#FFF3B0',
    hills: ['#F2FAEE', '#CBE8C5', '#C4E5BD', '#CEEBC8'],
    trail: ['#C7E4BE', '#E7C998', '#F7E4BE'],
    dash: '#E5C896',
  },
  'disney-castle': {
    bg: ['#E6D9F6', '#F5EDFB', '#FBE3EE'],
    glow: '#FFF0C2',
    hills: ['#F8F1FD', '#DCCBF0', '#E6D3F3', '#F3D6E8'],
    trail: ['#D9C6EE', '#E9BE62', '#F9DE8E'],
    dash: '#E3B44E',
  },
  'frozen-palace': {
    bg: ['#D2ECFA', '#EAF7FD', '#F7FBFF'],
    glow: '#FFFFFF',
    hills: ['#FFFFFF', '#CFE8F7', '#E6F3FB', '#DDEFFA'],
    trail: ['#BFE0F4', '#9FD0EE', '#E8F6FE'],
    dash: '#9FD0EE',
  },
  'coral-reef': {
    bg: ['#86D8EA', '#5BC0D8', '#3DA6C6'],
    glow: '#E4FBFF',
    hills: ['#A6E4EF', '#62BFD6', '#F2DDAE', '#EBD39F'],
    trail: ['#4FB0C8', '#E9CF97', '#F7E6BE'],
    dash: '#DDBF83',
  },
  'candy-land': {
    bg: ['#FFE6EE', '#FFF3EA', '#FCE1EC'],
    glow: '#FFFFFF',
    hills: ['#FFF7F0', '#F9CFE0', '#D9F1E4', '#FBD7C7'],
    trail: ['#F6C2D6', '#B57A4C', '#E3A86E'],
    dash: '#FFFFFF',
  },
  'pokemon-valley': {
    bg: ['#D6F1CC', '#E9F7E1', '#CBEABE'],
    glow: '#FFF3B0',
    hills: ['#F1FAEC', '#BFE4B1', '#B8DFA9', '#C7E8BA'],
    trail: ['#B4DCA4', '#D9B98A', '#EED9AE'],
    dash: '#D2B07E',
  },
};

/** Decoration spots chosen to stay clear of both trail layouts. */
const BIG_SPOTS: Array<{ x: number; y: number; s: number }> = [
  { x: 42, y: 76, s: 0.95 },
  { x: 954, y: 84, s: 0.85 },
  { x: 460, y: 200, s: 0.78 },
  { x: 606, y: 212, s: 0.58 },
  { x: 320, y: 356, s: 0.72 },
  { x: 515, y: 352, s: 0.68 },
  { x: 54, y: 482, s: 0.92 },
  { x: 946, y: 302, s: 0.78 },
];

const SMALL_SPOTS: Point[] = [
  { x: 226, y: 182 },
  { x: 365, y: 188 },
  { x: 658, y: 188 },
  { x: 218, y: 348 },
  { x: 412, y: 362 },
  { x: 614, y: 346 },
  { x: 260, y: 498 },
  { x: 556, y: 494 },
  { x: 886, y: 192 },
];

const ACCENTS = ['#FFFFFF', '#F7C948', '#F497A9'];

/* ----------------------------- Small shapes ----------------------------- */

function starPoints(rOuter: number, rInner: number, n = 5): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (Math.PI / n) * i - Math.PI / 2;
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
}

function Tree({ x, y, scale = 1, tint = '#65C47B', top = '#A2E2AE' }: { x: number; y: number; scale?: number; tint?: string; top?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="18" rx="22" ry="7" fill="rgba(44,42,58,0.09)" />
      <rect x="-5" y="0" width="10" height="19" rx="4" fill="#A6744C" />
      <circle cx="-12" cy="-6" r="16" fill={tint} />
      <circle cx="12" cy="-4" r="15" fill={tint} />
      <circle cx="0" cy="-18" r="19" fill={tint} />
      <circle cx="-5" cy="-23" r="8" fill={top} opacity="0.5" />
    </g>
  );
}

function Flower({ x, y, color = '#FFFFFF' }: Point & { color?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="0" cy="-5" r="3.4" fill={color} />
      <circle cx="4.8" cy="-1.5" r="3.4" fill={color} />
      <circle cx="3" cy="4" r="3.4" fill={color} />
      <circle cx="-3" cy="4" r="3.4" fill={color} />
      <circle cx="-4.8" cy="-1.5" r="3.4" fill={color} />
      <circle cx="0" cy="0" r="2.8" fill="#F7C948" />
    </g>
  );
}

function Sparkle({ x, y, size = 1, color = '#F5BD33' }: Point & { size?: number; color?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0 -9 Q1.6 -1.6 9 0 Q1.6 1.6 0 9 Q-1.6 1.6 -9 0 Q-1.6 -1.6 0 -9 Z"
      fill={color}
    />
  );
}

function Snowflake({ x, y, size = 1 }: Point & { size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round">
      <path d="M0 -8 L0 8 M-7 -4 L7 4 M-7 4 L7 -4" />
      <circle cx="0" cy="0" r="1.8" fill="#9FD0EE" stroke="none" />
    </g>
  );
}

function Fir({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="20" rx="22" ry="6" fill="rgba(31,99,142,0.1)" />
      <rect x="-4" y="8" width="8" height="12" rx="3" fill="#8E6A4E" />
      <path d="M0 -40 L22 -4 L12 -4 L26 14 L-26 14 L-12 -4 L-22 -4 Z" fill="#4E9E8C" />
      <path d="M0 -40 L10 -24 L4 -26 L0 -22 L-4 -26 L-10 -24 Z" fill="#FFFFFF" />
      <path d="M-14 -4 L-6 -8 L0 -4 L6 -8 L14 -4 Z" fill="#FFFFFF" opacity="0.9" />
      <path d="M-20 14 L-10 8 L0 13 L10 8 L20 14 Z" fill="#FFFFFF" opacity="0.9" />
    </g>
  );
}

function Seaweed({ x, y, scale = 1, tint = '#3FB27F' }: { x: number; y: number; scale?: number; tint?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" strokeLinecap="round">
      <ellipse cx="0" cy="20" rx="24" ry="6" fill="rgba(20,70,90,0.15)" />
      <path d="M-10 20 Q-22 0 -10 -16 Q0 -30 -12 -48" stroke={tint} strokeWidth="8" />
      <path d="M4 20 Q14 2 4 -12 Q-4 -24 8 -38" stroke="#5CCB93" strokeWidth="7" />
      <path d="M16 20 Q24 8 18 -4" stroke={tint} strokeWidth="6" />
    </g>
  );
}

function Bubbles({ x, y }: Point) {
  return (
    <g transform={`translate(${x} ${y})`} fill="rgba(255,255,255,0.25)" stroke="#E4FBFF" strokeWidth="1.8">
      <circle cx="0" cy="0" r="5" />
      <circle cx="7" cy="-9" r="3.2" />
      <circle cx="-3" cy="-16" r="2.4" />
    </g>
  );
}

function Fish({ x, y, color, flip = false }: Point & { color: string; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M12 0 L24 -9 L24 9 Z" fill={color} />
      <ellipse cx="0" cy="0" rx="15" ry="9.5" fill={color} />
      <path d="M-2 -9 Q2 0 -2 9" stroke="#FFFFFF" strokeWidth="2.4" fill="none" opacity="0.8" />
      <circle cx="-8" cy="-2" r="2.4" fill="#2C2A3A" />
    </g>
  );
}

function Lollipop({ x, y, scale = 1, color = '#F06A8F' }: { x: number; y: number; scale?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="20" rx="18" ry="5" fill="rgba(141,42,74,0.1)" />
      <rect x="-2.5" y="-6" width="5" height="26" rx="2.5" fill="#FFFDF7" stroke="#E7D7CB" strokeWidth="1" />
      <circle cx="0" cy="-22" r="20" fill={color} />
      <path d="M0 -22 m-14 0 a14 14 0 1 1 14 14 a9 9 0 1 1 -9 -9 a5 5 0 1 1 5 5" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <circle cx="-8" cy="-32" r="4" fill="#FFFFFF" opacity="0.45" />
    </g>
  );
}

function Gumdrop({ x, y, color }: Point & { color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-8 5 Q-8 -8 0 -8 Q8 -8 8 5 Z" fill={color} />
      <circle cx="-2.5" cy="-3" r="1.4" fill="#FFFFFF" opacity="0.7" />
      <circle cx="2.5" cy="0" r="1.2" fill="#FFFFFF" opacity="0.7" />
    </g>
  );
}

function GrassTuft({ x, y }: Point) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M-7 5 Q-6 -4 -9 -10 M0 5 Q0 -6 2 -13 M7 5 Q7 -3 10 -9"
      stroke="#4FA95E"
      strokeWidth="3"
      strokeLinecap="round"
      fill="none"
    />
  );
}

/* ------------------------------ Landmarks ------------------------------- */

interface LandmarkProps {
  sign: string;
  mini?: boolean;
}

function GoalSign({ text, y, stroke, color }: { text: string; y: number; stroke: string; color: string }) {
  const width = Math.max(112, text.length * 11 + 30);
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x={-width / 2} y={-14} width={width} height={28} rx={14} fill="#FFFDF7" stroke={stroke} strokeWidth="3" />
      <text x="0" y="5" textAnchor="middle" fontFamily="'Fredoka', sans-serif" fontSize="15" fontWeight="700" fill={color}>
        {text}
      </text>
    </g>
  );
}

function LakeLandmark({ sign, mini }: LandmarkProps) {
  return (
    <g>
      <ellipse cx="0" cy="4" rx="112" ry="74" fill="#F4DCA9" />
      <ellipse cx="0" cy="2" rx="102" ry="65" fill="#C4EBF9" />
      <ellipse cx="2" cy="2" rx="94" ry="58" fill={mini ? '#46A9E3' : 'url(#eaMdLake)'} />
      <ellipse cx="-24" cy="-14" rx="28" ry="8" fill="#FFFFFF" opacity="0.24" />
      <ellipse cx="28" cy="16" rx="22" ry="6.5" fill="#FFFFFF" opacity="0.22" />
      <path
        className="ea-lake-ripple"
        d="M-54 14 Q-40 9 -26 14 M10 -24 Q24 -29 38 -24 M-8 34 Q6 29 20 34"
        stroke="#E6F8FF"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
      <g transform="translate(-52 -24)">
        <circle cx="0" cy="0" r="11" fill="#58B970" />
        <path d="M0 0 L11 -4 L11 4 Z" fill="#46A9E3" />
        <circle cx="-2" cy="-2" r="4" fill="#F99BB3" />
        <circle cx="-2" cy="-2" r="1.8" fill="#F7C948" />
      </g>
      <g transform="translate(56 -22)">
        <circle cx="0" cy="0" r="9.5" fill="#4DAE65" />
        <path d="M0 0 L-9 -4 L-9 4 Z" fill="#3B9CD4" />
      </g>
      <path
        d="M84 -36 Q90 -56 88 -66 M92 -30 Q100 -48 102 -58 M-86 30 Q-94 12 -98 2"
        stroke="#469959"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="88" cy="-62" rx="3.5" ry="7" fill="#8E5D38" />
      {!mini && (
        <g transform="translate(0 -76)">
          <rect x="-4" y="8" width="8" height="22" rx="3" fill="#9E6E47" />
          <rect x="-56" y="-16" width="112" height="28" rx="10" fill="#FFFDF7" stroke="#2B8BC7" strokeWidth="3" />
          <text x="0" y="3" textAnchor="middle" fontFamily="'Fredoka', sans-serif" fontSize="16" fontWeight="700" fill="#1D699B">
            {sign}
          </text>
        </g>
      )}
    </g>
  );
}

function CastleLandmark({ sign, mini }: LandmarkProps) {
  const roof = (cx: number, base: number, h: number, w: number, fill: string) => (
    <g>
      <path d={`M${cx - w} ${base} L${cx} ${base - h} L${cx + w} ${base} Z`} fill={fill} />
      <path d={`M${cx} ${base - h} L${cx} ${base - h - 14}`} stroke="#9E6E47" strokeWidth="2" />
      <path d={`M${cx} ${base - h - 14} L${cx + 13} ${base - h - 10} L${cx} ${base - h - 6} Z`} fill="#F5BD33" />
    </g>
  );
  return (
    <g>
      <ellipse cx="0" cy="6" rx="122" ry="72" fill="#E2CDF2" />
      {/* Walls & towers */}
      <rect x="-66" y="-62" width="132" height="52" rx="4" fill="#FBF6FF" stroke="#B79AD9" strokeWidth="3" />
      <rect x="-94" y="-76" width="32" height="68" rx="4" fill="#F4ECFF" stroke="#B79AD9" strokeWidth="3" />
      <rect x="62" y="-76" width="32" height="68" rx="4" fill="#F4ECFF" stroke="#B79AD9" strokeWidth="3" />
      <rect x="-20" y="-88" width="40" height="56" rx="4" fill="#F4ECFF" stroke="#B79AD9" strokeWidth="3" />
      {roof(-78, -76, 34, 21, '#9C62C9')}
      {roof(78, -76, 34, 21, '#9C62C9')}
      {roof(0, -88, 40, 26, '#E06086')}
      {/* Windows & gate */}
      <circle cx="-78" cy="-56" r="5" fill="#F9DE8E" />
      <circle cx="78" cy="-56" r="5" fill="#F9DE8E" />
      <circle cx="0" cy="-70" r="6" fill="#F9DE8E" />
      <rect x="-48" y="-50" width="10" height="14" rx="5" fill="#C9B2E8" />
      <rect x="38" y="-50" width="10" height="14" rx="5" fill="#C9B2E8" />
      <path d="M-16 -10 L-16 -30 Q0 -46 16 -30 L16 -10 Z" fill="#7A4FA0" />
      {/* Golden plaza where figures arrive */}
      <ellipse cx="0" cy="14" rx="96" ry="44" fill="#F9DE8E" stroke="#E9BE62" strokeWidth="4" />
      <ellipse cx="-20" cy="6" rx="34" ry="10" fill="#FFF3C8" opacity="0.7" />
      <Sparkle x={-104} y={-40} size={1.1} />
      <Sparkle x={108} y={-20} size={0.9} color="#FFFFFF" />
      <Sparkle x={-40} y={-112} size={0.8} color="#FFFFFF" />
      {!mini && <GoalSign text={sign} y={78} stroke="#9C62C9" color="#603087" />}
    </g>
  );
}

function IcePalaceLandmark({ sign, mini }: LandmarkProps) {
  return (
    <g>
      <ellipse cx="0" cy="6" rx="122" ry="72" fill="#FFFFFF" opacity="0.85" />
      {/* Crystal spires */}
      <path d="M-96 -6 L-80 -66 L-64 -6 Z" fill="#BFE6FA" stroke="#4BA6DC" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M64 -6 L80 -66 L96 -6 Z" fill="#BFE6FA" stroke="#4BA6DC" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-62 -6 L-40 -92 L-18 -6 Z" fill="#D9F1FD" stroke="#4BA6DC" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M18 -6 L40 -92 L62 -6 Z" fill="#D9F1FD" stroke="#4BA6DC" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M-26 -6 L0 -124 L26 -6 Z" fill="#E9F8FF" stroke="#4BA6DC" strokeWidth="3" strokeLinejoin="round" />
      <path d="M0 -124 L0 -6 M-40 -92 L-40 -6 M40 -92 L40 -6" stroke="#8FD0F2" strokeWidth="1.8" opacity="0.8" />
      <path d="M-14 -6 L-14 -28 Q0 -42 14 -28 L14 -6 Z" fill="#4BA6DC" opacity="0.75" />
      {/* Frozen plaza */}
      <ellipse cx="0" cy="14" rx="96" ry="44" fill="#E8F6FE" stroke="#9FD0EE" strokeWidth="4" />
      <path d="M-60 10 L-30 4 M20 22 L56 16 M-20 32 L6 28" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      <Snowflake x={-108} y={-46} size={1.2} />
      <Snowflake x={110} y={-30} />
      <Snowflake x={-60} y={-110} size={0.8} />
      {!mini && <GoalSign text={sign} y={78} stroke="#4BA6DC" color="#1F638E" />}
    </g>
  );
}

function ReefLandmark({ sign, mini }: LandmarkProps) {
  return (
    <g>
      <ellipse cx="0" cy="10" rx="124" ry="70" fill="#EBD39F" />
      {/* Coral branches */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-82 0 L-82 -46 M-82 -26 L-100 -50 M-82 -34 L-64 -62 M-72 -50 L-58 -48" stroke="#F57F8E" strokeWidth="9" />
        <path d="M-34 -4 L-38 -60 M-37 -36 L-56 -70 M-36 -46 L-18 -82" stroke="#F7A64A" strokeWidth="8" />
        <path d="M30 -4 L34 -54 M33 -30 L52 -68 M34 -40 L16 -74" stroke="#B47AD6" strokeWidth="8" />
        <path d="M84 0 L84 -40 M84 -22 L102 -46 M84 -30 L68 -54" stroke="#F57F8E" strokeWidth="9" />
      </g>
      <circle cx="0" cy="-58" r="18" fill="#F7A64A" opacity="0.9" />
      <circle cx="0" cy="-58" r="10" fill="#FFD27F" />
      {/* Sandy plaza */}
      <ellipse cx="0" cy="16" rx="96" ry="42" fill="#F7E6BE" stroke="#E2C88C" strokeWidth="4" />
      {/* Clam & starfish */}
      <g transform="translate(-74 30)">
        <path d="M0 0 L-16 -10 Q-12 -24 0 -26 Q12 -24 16 -10 Z" fill="#F7B7C8" stroke="#FFFDF7" strokeWidth="2" />
        <circle cx="0" cy="-8" r="4" fill="#FFFFFF" />
      </g>
      <polygon transform="translate(76 28) scale(0.6)" points={starPoints(18, 8)} fill="#F06A68" />
      <Bubbles x={-110} y={-60} />
      <Bubbles x={112} y={-50} />
      {!mini && <GoalSign text={sign} y={78} stroke="#2FA690" color="#1B6A5C" />}
    </g>
  );
}

function CandyHouseLandmark({ sign, mini }: LandmarkProps) {
  return (
    <g>
      <ellipse cx="0" cy="6" rx="122" ry="72" fill="#F9CFE0" />
      <Lollipop x={-96} y={-14} scale={0.8} color="#7FC8F8" />
      <Lollipop x={98} y={-14} scale={0.8} color="#F5BD33" />
      {/* Gingerbread house */}
      <rect x="-56" y="-62" width="112" height="56" rx="6" fill="#C98A55" stroke="#9A6238" strokeWidth="3" />
      <path d="M-70 -58 L0 -116 L70 -58 Z" fill="#B57A4C" stroke="#9A6238" strokeWidth="3" strokeLinejoin="round" />
      <path
        d="M-66 -58 L0 -110 L66 -58 Q58 -48 50 -58 Q42 -48 34 -58 Q26 -48 18 -58 Q10 -48 2 -58 Q-6 -48 -14 -58 Q-22 -48 -30 -58 Q-38 -48 -46 -58 Q-54 -48 -62 -58 Z"
        fill="#FFFDF7"
      />
      <circle cx="-24" cy="-80" r="5" fill="#EE5D5B" />
      <circle cx="10" cy="-92" r="5" fill="#58B970" />
      <circle cx="26" cy="-74" r="5" fill="#F5BD33" />
      <rect x="-42" y="-46" width="20" height="18" rx="4" fill="#FFF0C2" stroke="#FFFDF7" strokeWidth="3" />
      <rect x="22" y="-46" width="20" height="18" rx="4" fill="#FFF0C2" stroke="#FFFDF7" strokeWidth="3" />
      <path d="M-12 -6 L-12 -30 Q0 -40 12 -30 L12 -6 Z" fill="#8A5530" />
      {/* Frosted plaza */}
      <ellipse cx="0" cy="14" rx="96" ry="44" fill="#FFE3EE" stroke="#F6A9C6" strokeWidth="4" />
      {[
        [-50, 10, '#EE5D5B'],
        [-20, 28, '#4BA6DC'],
        [14, 4, '#58B970'],
        [44, 26, '#F5BD33'],
        [62, 6, '#B47AD6'],
        [-64, 30, '#4BA6DC'],
      ].map(([sx, sy, c], i) => (
        <rect key={i} x={Number(sx)} y={Number(sy)} width="9" height="3.5" rx="1.75" fill={String(c)} transform={`rotate(${i * 37} ${Number(sx)} ${Number(sy)})`} />
      ))}
      {!mini && <GoalSign text={sign} y={78} stroke="#E06086" color="#8D2A4A" />}
    </g>
  );
}

function ArenaLandmark({ sign, mini }: LandmarkProps) {
  return (
    <g>
      <ellipse cx="0" cy="6" rx="122" ry="72" fill="#BFE4B1" />
      {/* Arena building */}
      <rect x="-82" y="-60" width="164" height="54" rx="8" fill="#F5F0E6" stroke="#C4453F" strokeWidth="3" />
      <path d="M-74 -58 Q0 -126 74 -58 Z" fill="#F06A68" stroke="#C4453F" strokeWidth="3" />
      <path d="M-40 -84 Q0 -108 40 -84" stroke="#FFFFFF" strokeWidth="3" fill="none" opacity="0.6" />
      {[-62, -36, 36, 62].map((wx) => (
        <rect key={wx} x={wx - 7} y="-46" width="14" height="18" rx="4" fill="#7FC8F8" />
      ))}
      {/* Generic catch-ball emblem */}
      <g transform="translate(0 -44)">
        <circle r="17" fill="#FFFFFF" stroke="#2C2A3A" strokeWidth="3" />
        <path d="M-17 0 A17 17 0 0 1 17 0 Z" fill="#EE5D5B" stroke="#2C2A3A" strokeWidth="3" />
        <circle r="5.5" fill="#FFFFFF" stroke="#2C2A3A" strokeWidth="3" />
      </g>
      {/* Battle field plaza */}
      <ellipse cx="0" cy="14" rx="98" ry="44" fill="#9ED68B" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M0 -26 L0 54" stroke="#FFFFFF" strokeWidth="3" opacity="0.8" />
      <ellipse cx="0" cy="14" rx="20" ry="10" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.8" />
      <GrassTuft x={-110} y={-20} />
      <GrassTuft x={112} y={-26} />
      {!mini && <GoalSign text={sign} y={78} stroke="#43A58A" color="#216854" />}
    </g>
  );
}

const LANDMARKS: Record<BoardTheme, (p: LandmarkProps) => ReactNode> = {
  meadow: LakeLandmark,
  'disney-castle': CastleLandmark,
  'frozen-palace': IcePalaceLandmark,
  'coral-reef': ReefLandmark,
  'candy-land': CandyHouseLandmark,
  'pokemon-valley': ArenaLandmark,
};

/* ----------------------------- Decorations ------------------------------ */

function BigDecoration({ theme, x, y, s, i }: { theme: BoardTheme; x: number; y: number; s: number; i: number }) {
  switch (theme) {
    case 'meadow': {
      const tints = ['#63C279', '#58B970', '#72CC84', '#58B970', '#63C279', '#77D088', '#56B66E', '#6BC97F'];
      return <Tree x={x} y={y} scale={s} tint={tints[i % tints.length]} />;
    }
    case 'disney-castle': {
      const tints = ['#C9A5EA', '#F3A9CB', '#B795E3', '#F3A9CB'];
      return <Tree x={x} y={y} scale={s} tint={tints[i % tints.length]} top="#FFFFFF" />;
    }
    case 'frozen-palace':
      return <Fir x={x} y={y} scale={s} />;
    case 'coral-reef':
      return <Seaweed x={x} y={y} scale={s} tint={i % 2 === 0 ? '#3FB27F' : '#2E9C8E'} />;
    case 'candy-land': {
      const colors = ['#F06A8F', '#7FC8F8', '#F5BD33', '#B47AD6'];
      return <Lollipop x={x} y={y} scale={s * 0.9} color={colors[i % colors.length]} />;
    }
    case 'pokemon-valley': {
      const tints = ['#4FAE5F', '#5CB868', '#3E9E54', '#66C173'];
      return <Tree x={x} y={y} scale={s} tint={tints[i % tints.length]} top="#B8E6A8" />;
    }
  }
}

function SmallDecoration({ theme, x, y, i }: { theme: BoardTheme; x: number; y: number; i: number }) {
  switch (theme) {
    case 'meadow':
      return <Flower x={x} y={y} color={ACCENTS[(i * 2) % 3]} />;
    case 'disney-castle':
      return <Sparkle x={x} y={y} size={0.9} color={i % 2 === 0 ? '#F5BD33' : '#FFFFFF'} />;
    case 'frozen-palace':
      return <Snowflake x={x} y={y} size={1.1} />;
    case 'coral-reef':
      return <Bubbles x={x} y={y} />;
    case 'candy-land':
      return <Gumdrop x={x} y={y} color={['#EE5D5B', '#58B970', '#F5BD33', '#4BA6DC'][i % 4]} />;
    case 'pokemon-valley':
      return i % 2 === 0 ? <GrassTuft x={x} y={y} /> : <Flower x={x} y={y} color={i % 3 === 0 ? '#F7C948' : '#FFFFFF'} />;
  }
}

/* ------------------------------- Scenery -------------------------------- */

export interface BoardSceneryProps {
  theme: BoardTheme;
  pathD: string;
  finishCenter: Point;
}

/** Background, trail and finish landmark for the full 1000×540 board. */
export function BoardScenery({ theme, pathD, finishCenter }: BoardSceneryProps) {
  const pal = PALETTES[theme] ?? PALETTES.meadow;
  const meta: BoardThemeMeta = BOARD_THEME_MAP[theme] ?? BOARD_THEME_MAP.meadow;
  const Landmark = LANDMARKS[theme] ?? LakeLandmark;
  const connector = `M 730 422 Q 770 420 ${finishCenter.x - 50} ${finishCenter.y}`;
  // Tall landmarks need the far-right spot next to the goal kept clear.
  const bigSpots = theme === 'meadow' ? BIG_SPOTS : BIG_SPOTS.slice(0, 7);

  return (
    <g className={`ea-scenery ea-scenery--${theme}`}>
      <defs>
        <linearGradient id="eaScnBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.bg[0]} />
          <stop offset="55%" stopColor={pal.bg[1]} />
          <stop offset="100%" stopColor={pal.bg[2]} />
        </linearGradient>
        <radialGradient id="eaScnGlow" cx="0.1" cy="0.06" r="0.38">
          <stop offset="0%" stopColor={pal.glow} stopOpacity="0.65" />
          <stop offset="100%" stopColor={pal.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="eaMdLake" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#89D8FA" />
          <stop offset="55%" stopColor="#46A9E3" />
          <stop offset="100%" stopColor="#2B8BC7" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="1000" height="540" rx="26" fill="url(#eaScnBg)" />
      <rect x="0" y="0" width="1000" height="540" rx="26" fill="url(#eaScnGlow)" />

      {/* Rolling hills / dunes / snow drifts */}
      <ellipse cx="220" cy="40" rx="340" ry="95" fill={pal.hills[0]} opacity="0.7" />
      <ellipse cx="820" cy="24" rx="280" ry="84" fill={pal.hills[1]} opacity="0.55" />
      <ellipse cx="140" cy="510" rx="270" ry="75" fill={pal.hills[2]} opacity="0.6" />
      <ellipse cx="640" cy="530" rx="310" ry="70" fill={pal.hills[3]} opacity="0.55" />

      {theme === 'disney-castle' && (
        <g opacity="0.8">
          <Sparkle x={150} y={30} size={0.7} color="#FFFFFF" />
          <Sparkle x={560} y={44} size={0.6} color="#FFFFFF" />
          <Sparkle x={720} y={30} size={0.8} color="#F5BD33" />
        </g>
      )}
      {theme === 'coral-reef' && (
        <g>
          <path d="M0 60 Q250 20 500 60 T1000 50" stroke="#E4FBFF" strokeWidth="6" fill="none" opacity="0.25" />
          <Fish x={190} y={40} color="#F7A64A" />
          <Fish x={700} y={36} color="#F06A8F" flip />
          <Fish x={420} y={508} color="#F5BD33" flip />
        </g>
      )}

      {/* Trail: border, edge, surface, dashed centerline */}
      <path d={pathD} fill="none" stroke={pal.trail[0]} strokeWidth="86" strokeLinecap="round" strokeLinejoin="round" />
      <path d={pathD} fill="none" stroke={pal.trail[1]} strokeWidth="66" strokeLinecap="round" strokeLinejoin="round" />
      <path d={pathD} fill="none" stroke={pal.trail[2]} strokeWidth="54" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d={pathD}
        fill="none"
        stroke={pal.dash}
        strokeWidth="3.5"
        strokeDasharray="10 16"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Connector into the goal */}
      <path d={connector} fill="none" stroke={pal.trail[1]} strokeWidth="62" strokeLinecap="round" />
      <path d={connector} fill="none" stroke={pal.trail[2]} strokeWidth="50" strokeLinecap="round" />

      {bigSpots.map((spot, i) => (
        <BigDecoration key={`big-${i}`} theme={theme} x={spot.x} y={spot.y} s={spot.s} i={i} />
      ))}

      {theme === 'meadow' && (
        <g>
          <ellipse cx="268" cy="184" rx="8" ry="5" fill="#D5DEC8" />
          <ellipse cx="282" cy="190" rx="5" ry="3.5" fill="#E3EBD7" />
          <ellipse cx="670" cy="340" rx="9" ry="5.5" fill="#D5DEC8" />
          <ellipse cx="426" cy="494" rx="7" ry="4.5" fill="#D5DEC8" />
        </g>
      )}

      {SMALL_SPOTS.map((spot, i) => (
        <SmallDecoration key={`small-${i}`} theme={theme} x={spot.x} y={spot.y} i={i} />
      ))}

      <g transform={`translate(${finishCenter.x} ${finishCenter.y})`}>
        <Landmark sign={meta.goalSign} />
      </g>
    </g>
  );
}

/* ------------------------------- Preview -------------------------------- */

const PREVIEW_TILE_COLORS = ['#EE5D5B', '#F5BD33', '#4BA6DC', '#58B970'];
const PREVIEW_TILES: Point[] = [
  { x: 26, y: 20 },
  { x: 50, y: 16 },
  { x: 74, y: 22 },
  { x: 98, y: 32 },
  { x: 74, y: 44 },
  { x: 48, y: 50 },
  { x: 38, y: 64 },
  { x: 62, y: 66 },
];

/** Small, id-free preview of a board theme for the setup picker (140×78). */
export function BoardPreview({ theme }: { theme: BoardTheme }) {
  const pal = PALETTES[theme] ?? PALETTES.meadow;
  const meta = BOARD_THEME_MAP[theme] ?? BOARD_THEME_MAP.meadow;
  const Landmark = LANDMARKS[theme] ?? LakeLandmark;
  const trail = 'M18 20 C44 10, 80 18, 100 30 C112 40, 92 46, 70 46 C40 46, 26 56, 40 64 C56 70, 76 66, 92 64';

  return (
    <svg viewBox="0 0 140 78" className="ea-board-preview" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect x="0" y="0" width="140" height="78" fill={pal.bg[1]} />
      <ellipse cx="30" cy="4" rx="60" ry="16" fill={pal.hills[0]} opacity="0.8" />
      <ellipse cx="120" cy="80" rx="60" ry="16" fill={pal.hills[3]} opacity="0.8" />
      <g transform="translate(14 54) scale(0.28)">
        <BigDecoration theme={theme} x={0} y={0} s={1} i={0} />
      </g>
      <g transform="translate(124 14) scale(0.26)">
        <BigDecoration theme={theme} x={0} y={0} s={1} i={1} />
      </g>
      <path d={trail} fill="none" stroke={pal.trail[1]} strokeWidth="11" strokeLinecap="round" />
      <path d={trail} fill="none" stroke={pal.trail[2]} strokeWidth="8" strokeLinecap="round" />
      {PREVIEW_TILES.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) scale(0.22)`}>
          <ThemedTile style={meta.tileStyle} hex={PREVIEW_TILE_COLORS[i % 4]} darkHex="#2C2A3A" />
        </g>
      ))}
      <g transform="translate(108 57) scale(0.22)">
        <Landmark sign={meta.goalSign} mini />
      </g>
    </svg>
  );
}

/* ------------------------------ Tile shapes ----------------------------- */

export interface ThemedTileProps {
  style: BoardThemeMeta['tileStyle'];
  hex: string;
  darkHex: string;
}

/** One colored board field, drawn in the theme's shape (centered at 0,0). */
export function ThemedTile({ style, hex, darkHex }: ThemedTileProps) {
  const rim = '#FFFDF7';
  switch (style) {
    case 'star':
      return (
        <g>
          <polygon points={starPoints(26, 12.5)} fill={hex} stroke={rim} strokeWidth="3.2" strokeLinejoin="round" />
          <circle cx="0" cy="1" r="7" fill={darkHex} opacity="0.16" />
          <circle cx="-5" cy="-7" r="3.2" fill="#FFFFFF" opacity="0.45" />
        </g>
      );
    case 'crystal':
      return (
        <g>
          <polygon points="0,-26 21,-9 14,22 -14,22 -21,-9" fill={hex} stroke={rim} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M-21 -9 L0 -2 L21 -9 M0 -2 L0 22 M0 -26 L0 -2" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.5" fill="none" />
          <path d="M-8 -17 L-14 -9" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        </g>
      );
    case 'shell':
      return (
        <g>
          <path d="M0 21 L-24 -2 Q-22 -24 0 -26 Q22 -24 24 -2 Z" fill={hex} stroke={rim} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M0 19 L-14 -20 M0 19 L0 -24 M0 19 L14 -20" stroke="#FFFFFF" strokeWidth="2" opacity="0.5" fill="none" />
          <rect x="-7" y="17" width="14" height="7" rx="3" fill={darkHex} opacity="0.35" />
        </g>
      );
    case 'candy':
      return (
        <g>
          <path d="M-15 0 L-29 -11 L-27 11 Z" fill={hex} stroke={rim} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M15 0 L29 -11 L27 11 Z" fill={hex} stroke={rim} strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="17" fill={hex} stroke={rim} strokeWidth="3.2" />
          <path d="M-9 -9 Q0 -3 -3 6 M3 -12 Q12 -4 6 10" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.7" />
        </g>
      );
    case 'poke':
      return (
        <g>
          <circle cx="0" cy="0" r="21" fill={rim} />
          <path d="M-21 0 A21 21 0 0 1 21 0 Z" fill={hex} />
          <circle cx="0" cy="0" r="21" fill="none" stroke={rim} strokeWidth="3.2" />
          <path d="M-20 0 L20 0" stroke={darkHex} strokeWidth="3.5" />
          <circle cx="0" cy="0" r="6.5" fill={rim} stroke={darkHex} strokeWidth="3" />
        </g>
      );
    case 'footprint':
    default:
      return (
        <g>
          <ellipse cx="-4" cy="0" rx="19" ry="20" fill={hex} stroke={rim} strokeWidth="3.2" />
          <circle cx="17" cy="-12" r="6.8" fill={hex} stroke={rim} strokeWidth="2.8" />
          <circle cx="21" cy="0" r="7.2" fill={hex} stroke={rim} strokeWidth="2.8" />
          <circle cx="17" cy="12" r="6.8" fill={hex} stroke={rim} strokeWidth="2.8" />
          <ellipse cx="-7" cy="-6" rx="7" ry="4.5" fill="#FFFFFF" opacity="0.28" transform="rotate(-20 -7 -6)" />
          <circle cx="-4" cy="1" r="9.5" fill={darkHex} opacity="0.18" />
        </g>
      );
  }
}
