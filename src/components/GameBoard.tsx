import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ELEPHANT_COLOR_META, TILE_COLOR_META } from '../data/cards';
import { FIGURE_META_MAP } from '../data/figures';
import type { BoardTile, ElephantToken, GameMode, Player } from '../types/game';
import { BoardFigurePiece, FigureAvatar } from './GameFigures';

export { MiniElephant } from './GameFigures';

export interface GameBoardProps {
  board: BoardTile[];
  tokens: ElephantToken[];
  players: Player[];
  activePlayer: Player;
  mode: GameMode;
  drawPileCount: number;
  isBoardVisible: boolean;
  onDrawCard: () => void;
  onSpeakTurn?: () => void;
  onHopStep?: (stepIndex: number) => void;
  onTapFigure?: (token: ElephantToken) => void;
}

interface Point2D {
  x: number;
  y: number;
}

interface BezierSegment {
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
}

interface PathSample extends Point2D {
  dist: number;
  angleDeg: number;
}

function evalCubic(seg: BezierSegment, t: number): Point2D {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const mt3 = mt2 * mt;
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x: mt3 * seg.p0.x + 3 * mt2 * t * seg.p1.x + 3 * mt * t2 * seg.p2.x + t3 * seg.p3.x,
    y: mt3 * seg.p0.y + 3 * mt2 * t * seg.p1.y + 3 * mt * t2 * seg.p2.y + t3 * seg.p3.y,
  };
}

function buildCurveSamples(segments: BezierSegment[], stepsPerSegment = 70): PathSample[] {
  const raw: Point2D[] = [];
  segments.forEach((seg, segIdx) => {
    const start = segIdx === 0 ? 0 : 1;
    for (let i = start; i <= stepsPerSegment; i++) {
      raw.push(evalCubic(seg, i / stepsPerSegment));
    }
  });

  const samples: PathSample[] = [];
  let totalDist = 0;

  for (let i = 0; i < raw.length; i++) {
    const cur = raw[i];
    if (i > 0) {
      const prev = raw[i - 1];
      totalDist += Math.hypot(cur.x - prev.x, cur.y - prev.y);
    }
    const back = raw[Math.max(0, i - 1)];
    const fwd = raw[Math.min(raw.length - 1, i + 1)];
    const angleDeg = (Math.atan2(fwd.y - back.y, fwd.x - back.x) * 180) / Math.PI;
    samples.push({ x: cur.x, y: cur.y, dist: totalDist, angleDeg });
  }

  return samples;
}

function buildPathD(segments: BezierSegment[]): string {
  const first = segments[0];
  let d = `M ${first.p0.x} ${first.p0.y}`;
  for (const seg of segments) {
    d += ` C ${seg.p1.x} ${seg.p1.y}, ${seg.p2.x} ${seg.p2.y}, ${seg.p3.x} ${seg.p3.y}`;
  }
  return d;
}

function sampleAlongCurve(samples: PathSample[], fraction: number): PathSample {
  if (samples.length === 0) {
    return { x: 100, y: 100, dist: 0, angleDeg: 0 };
  }
  const total = samples[samples.length - 1].dist;
  const target = Math.max(0, Math.min(1, fraction)) * total;

  let lo = 0;
  let hi = samples.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].dist <= target) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const a = samples[lo];
  const b = samples[hi];
  const span = b.dist - a.dist || 1;
  const t = (target - a.dist) / span;

  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    dist: target,
    angleDeg: a.angleDeg,
  };
}

const THREE_LANE_CURVE: BezierSegment[] = [
  { p0: { x: 112, y: 128 }, p1: { x: 300, y: 92 }, p2: { x: 540, y: 140 }, p3: { x: 756, y: 112 } },
  { p0: { x: 756, y: 112 }, p1: { x: 898, y: 94 }, p2: { x: 912, y: 256 }, p3: { x: 760, y: 268 } },
  { p0: { x: 760, y: 268 }, p1: { x: 550, y: 250 }, p2: { x: 365, y: 294 }, p3: { x: 194, y: 274 } },
  { p0: { x: 194, y: 274 }, p1: { x: 76, y: 260 }, p2: { x: 72, y: 422 }, p3: { x: 206, y: 436 } },
  { p0: { x: 206, y: 436 }, p1: { x: 392, y: 454 }, p2: { x: 575, y: 408 }, p3: { x: 735, y: 422 } },
];

const SHORT_LANE_CURVE: BezierSegment[] = [
  { p0: { x: 122, y: 148 }, p1: { x: 325, y: 94 }, p2: { x: 570, y: 170 }, p3: { x: 760, y: 144 } },
  { p0: { x: 760, y: 144 }, p1: { x: 888, y: 128 }, p2: { x: 884, y: 262 }, p3: { x: 720, y: 274 } },
  { p0: { x: 720, y: 274 }, p1: { x: 490, y: 290 }, p2: { x: 280, y: 248 }, p3: { x: 185, y: 318 } },
  { p0: { x: 185, y: 318 }, p1: { x: 112, y: 372 }, p2: { x: 190, y: 436 }, p3: { x: 340, y: 424 } },
  { p0: { x: 340, y: 424 }, p1: { x: 490, y: 412 }, p2: { x: 615, y: 430 }, p3: { x: 735, y: 420 } },
];

const LAKE_CENTER: Point2D = { x: 856, y: 414 };

function getStackOffsets(count: number): Point2D[] {
  if (count <= 1) return [{ x: 0, y: 0 }];
  if (count === 2) {
    return [
      { x: -24, y: -4 },
      { x: 24, y: 6 },
    ];
  }
  if (count === 3) {
    return [
      { x: 0, y: -22 },
      { x: -30, y: 10 },
      { x: 30, y: 10 },
    ];
  }
  return [
    { x: -40, y: -20 },
    { x: 40, y: -20 },
    { x: -22, y: 14 },
    { x: 22, y: 14 },
  ];
}

function getLakeSpotOffsets(count: number): Point2D[] {
  if (count <= 1) return [{ x: -6, y: -4 }];
  if (count === 2) {
    return [
      { x: -34, y: -4 },
      { x: 22, y: 8 },
    ];
  }
  if (count === 3) {
    return [
      { x: -40, y: -2 },
      { x: 4, y: -18 },
      { x: 36, y: 10 },
    ];
  }
  return [
    { x: -42, y: -12 },
    { x: 16, y: -18 },
    { x: -24, y: 18 },
    { x: 36, y: 14 },
  ];
}

function Tree({ x, y, scale = 1, tint = '#65C47B' }: { x: number; y: number; scale?: number; tint?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="18" rx="22" ry="7" fill="rgba(44,42,58,0.09)" />
      <rect x="-5" y="0" width="10" height="19" rx="4" fill="#A6744C" />
      <circle cx="-12" cy="-6" r="16" fill={tint} />
      <circle cx="12" cy="-4" r="15" fill={tint} />
      <circle cx="0" cy="-18" r="19" fill={tint} />
      <circle cx="-5" cy="-23" r="8" fill="#A2E2AE" opacity="0.5" />
    </g>
  );
}

function Flower({ x, y, color = '#FFFFFF' }: { x: number; y: number; color?: string }) {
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

export function GameBoard({
  board,
  tokens,
  players,
  activePlayer,
  mode,
  drawPileCount,
  isBoardVisible,
  onDrawCard,
  onSpeakTurn,
  onHopStep,
  onTapFigure,
}: GameBoardProps) {
  const isShort = board.length <= 14;
  const curveSegments = isShort ? SHORT_LANE_CURVE : THREE_LANE_CURVE;

  // Step-by-step visual hopping positions so kids watch figures jump tile by tile
  const [visualPositions, setVisualPositions] = useState<Record<string, number>>(() =>
    Object.fromEntries(tokens.map((t) => [t.id, t.position])),
  );
  const [hoppingIds, setHoppingIds] = useState<Set<string>>(() => new Set());
  const [celebratingIds, setCelebratingIds] = useState<Set<string>>(() => new Set());
  const [hopNonce, setHopNonce] = useState(0);
  const [highlightedTile, setHighlightedTile] = useState<number | null>(null);
  const [tappedId, setTappedId] = useState<string | null>(null);

  const visualPositionsRef = useRef(visualPositions);
  visualPositionsRef.current = visualPositions;

  const onHopStepRef = useRef(onHopStep);
  onHopStepRef.current = onHopStep;

  const timersRef = useRef<number[]>([]);
  const tapTimerRef = useRef<number | null>(null);

  const clearAnimTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearAnimTimers();
      if (tapTimerRef.current !== null) {
        window.clearTimeout(tapTimerRef.current);
      }
    };
  }, [clearAnimTimers]);

  // Build stable target key for effect dependencies
  const tokenSignature = tokens.map((t) => `${t.id}:${t.position}`).join('|');

  useEffect(() => {
    clearAnimTimers();

    const current = visualPositionsRef.current;
    const needsSnap =
      tokens.length !== Object.keys(current).length ||
      tokens.some((t) => current[t.id] === undefined || t.position < current[t.id]);

    if (needsSnap) {
      const snapped = Object.fromEntries(tokens.map((t) => [t.id, t.position]));
      visualPositionsRef.current = snapped;
      setVisualPositions(snapped);
      setHoppingIds(new Set());
      setCelebratingIds(new Set());
      setHighlightedTile(null);
      return;
    }

    const lagging = tokens.filter((t) => (current[t.id] ?? 0) < t.position);
    if (lagging.length === 0) return;

    // Wait while overlays cover the board; if board becomes hidden mid-hop, snap cleanly
    if (!isBoardVisible) {
      return;
    }

    const stepDelayMs = 360;
    const startDelayMs = 180;
    let workingPos: Record<string, number> = { ...current };
    const movingSet = new Set(lagging.map((t) => t.id));
    let stepIndex = 0;

    const runNextStep = () => {
      const activeMovers = lagging.filter((t) => (workingPos[t.id] ?? 0) < t.position);
      if (activeMovers.length === 0) {
        setHoppingIds(new Set());
        setCelebratingIds(movingSet);
        const endTimer = window.setTimeout(() => {
          setCelebratingIds(new Set());
          setHighlightedTile(null);
        }, 950);
        timersRef.current.push(endTimer);
        return;
      }

      const nextPos: Record<string, number> = { ...workingPos };
      const stepHoppers = new Set<string>();
      let newestTile: number | null = null;

      for (const tok of activeMovers) {
        const nextIdx = Math.min(tok.position, (nextPos[tok.id] ?? 0) + 1);
        nextPos[tok.id] = nextIdx;
        stepHoppers.add(tok.id);
        newestTile = nextIdx;
      }

      workingPos = nextPos;
      visualPositionsRef.current = nextPos;
      setVisualPositions(nextPos);
      setHoppingIds(stepHoppers);
      setHopNonce((n) => n + 1);
      setHighlightedTile(newestTile);
      onHopStepRef.current?.(stepIndex);
      stepIndex += 1;

      const nextTimer = window.setTimeout(runNextStep, stepDelayMs);
      timersRef.current.push(nextTimer);
    };

    const initialTimer = window.setTimeout(runNextStep, startDelayMs);
    timersRef.current.push(initialTimer);

    return () => {
      clearAnimTimers();
    };
  }, [isBoardVisible, tokenSignature, clearAnimTimers, tokens]);

  const handleTapToken = useCallback(
    (token: ElephantToken) => {
      if (tapTimerRef.current !== null) {
        window.clearTimeout(tapTimerRef.current);
      }
      setTappedId(token.id);
      setHopNonce((n) => n + 1);
      onTapFigure?.(token);
      tapTimerRef.current = window.setTimeout(() => {
        setTappedId(null);
        tapTimerRef.current = null;
      }, 560);
    },
    [onTapFigure],
  );

  const { pathD, tileCoords, tileScale } = useMemo(() => {
    const samples = buildCurveSamples(curveSegments);
    const total = board.length;
    const coords: PathSample[] = [];

    // Footprint tiles run along the sandy path from start (0) to lake entry (total - 2),
    // and the final lake tile anchors cleanly inside the scenic Badesee.
    const footprintEndIdx = Math.max(1, total - 1);
    for (let i = 0; i < total; i++) {
      const tile = board[i];
      if (tile.type === 'lake') {
        coords.push({ x: LAKE_CENTER.x, y: LAKE_CENTER.y, dist: 1, angleDeg: 0 });
      } else {
        const denom = Math.max(1, footprintEndIdx - 1);
        const fraction = total <= 2 ? 0 : i / denom;
        coords.push(sampleAlongCurve(samples, fraction));
      }
    }

    const scale = total <= 14 ? 1.08 : total <= 18 ? 1.0 : 0.88;
    return {
      pathD: buildPathD(curveSegments),
      tileCoords: coords,
      tileScale: scale,
    };
  }, [board, curveSegments]);

  // Active token matching activePlayer
  const activeToken =
    tokens.find((t) => t.memberIds.includes(activePlayer.id)) ?? tokens[0];

  // Group tokens by *visual* tile position to offset cleanly while hopping/stacked
  const tokenPositions = useMemo(() => {
    const grouped = new Map<number, ElephantToken[]>();
    for (const token of tokens) {
      const shownPos = visualPositions[token.id] ?? token.position;
      const clampedPos = Math.max(0, Math.min(board.length - 1, shownPos));
      const list = grouped.get(clampedPos) ?? [];
      list.push(token);
      grouped.set(clampedPos, list);
    }

    const coordsMap = new Map<string, Point2D>();
    grouped.forEach((group, tileIdx) => {
      const base = tileCoords[tileIdx] ?? { x: 120, y: 120 };
      const isLake = board[tileIdx]?.type === 'lake';
      const offsets = isLake ? getLakeSpotOffsets(group.length) : getStackOffsets(group.length);
      group.forEach((tok, idx) => {
        const off = offsets[idx] ?? { x: 0, y: 0 };
        coordsMap.set(tok.id, { x: base.x + off.x, y: base.y + off.y });
      });
    });

    return coordsMap;
  }, [tokens, board, tileCoords, visualPositions]);

  const activeFigure = activeToken?.figure ?? activePlayer.figure ?? 'elephant';
  const activeFigureName = FIGURE_META_MAP[activeFigure]?.name ?? 'Elefant';

  const turnHeadline = useMemo(() => {
    if (mode === 'cooperative') {
      return `${activePlayer.name} zieht für alle!`;
    }
    return `${activePlayer.name} ist dran!`;
  }, [mode, activePlayer.name]);

  const turnKicker = useMemo(() => {
    if (mode === 'teams' && activeToken) {
      return `${activeToken.label} · ${activeFigureName}`;
    }
    if (mode === 'cooperative') {
      return `Gemeinsam (${players.length}) · ${activeFigureName}`;
    }
    return activeFigureName;
  }, [mode, activeToken, activeFigureName, players.length]);

  const activePalette = ELEPHANT_COLOR_META[activeToken?.color ?? activePlayer.elephantColor];
  const lastIndex = Math.max(1, board.length - 1);
  const stepsRemaining = Math.max(0, lastIndex - (activeToken?.position ?? 0));

  return (
    <div className="ea-board-screen">
      <div className="ea-board-frame">
        <svg
          viewBox="0 0 1000 540"
          className="ea-board-svg"
          role="img"
          aria-label="Spielbrett: Der Weg zum Badesee"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="eaMeadowBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DFF4DC" />
              <stop offset="55%" stopColor="#E9F6E5" />
              <stop offset="100%" stopColor="#D4ECCC" />
            </linearGradient>
            <linearGradient id="eaLakeGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#89D8FA" />
              <stop offset="55%" stopColor="#46A9E3" />
              <stop offset="100%" stopColor="#2B8BC7" />
            </linearGradient>
            <radialGradient id="eaSunGlow" cx="0.1" cy="0.06" r="0.38">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFF3B0" stopOpacity="0" />
            </radialGradient>
            <filter id="eaTileShadow" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="0" dy="4" stdDeviation="2.2" floodColor="#2C2A3A" floodOpacity="0.2" />
            </filter>
          </defs>

          {/* Sunlit meadow background */}
          <rect x="0" y="0" width="1000" height="540" rx="26" fill="url(#eaMeadowBg)" />
          <rect x="0" y="0" width="1000" height="540" rx="26" fill="url(#eaSunGlow)" />

          {/* Gentle rolling hills */}
          <ellipse cx="220" cy="40" rx="340" ry="95" fill="#F2FAEE" opacity="0.7" />
          <ellipse cx="820" cy="24" rx="280" ry="84" fill="#CBE8C5" opacity="0.55" />
          <ellipse cx="140" cy="510" rx="270" ry="75" fill="#C4E5BD" opacity="0.6" />
          <ellipse cx="640" cy="530" rx="310" ry="70" fill="#CEEBC8" opacity="0.55" />

          {/* Winding soft grass border under path */}
          <path
            d={pathD}
            fill="none"
            stroke="#C7E4BE"
            strokeWidth="86"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Outer sandy dirt edge */}
          <path
            d={pathD}
            fill="none"
            stroke="#E7C998"
            strokeWidth="66"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Warm sandy trail */}
          <path
            d={pathD}
            fill="none"
            stroke="#F7E4BE"
            strokeWidth="54"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle stepping dashed centerline */}
          <path
            d={pathD}
            fill="none"
            stroke="#E5C896"
            strokeWidth="3.5"
            strokeDasharray="10 16"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Connector from trail end into the sparkling lake */}
          <path
            d={`M 730 422 Q 770 420 ${LAKE_CENTER.x - 50} ${LAKE_CENTER.y}`}
            fill="none"
            stroke="#E7C998"
            strokeWidth="62"
            strokeLinecap="round"
          />
          <path
            d={`M 730 422 Q 770 420 ${LAKE_CENTER.x - 50} ${LAKE_CENTER.y}`}
            fill="none"
            stroke="#F7E4BE"
            strokeWidth="50"
            strokeLinecap="round"
          />

          {/* Scenic decorative bushes & trees (away from path) */}
          <Tree x={42} y={76} scale={0.95} tint="#63C279" />
          <Tree x={954} y={84} scale={0.85} tint="#58B970" />
          <Tree x={460} y={200} scale={0.78} tint="#72CC84" />
          <Tree x={606} y={212} scale={0.58} tint="#58B970" />
          <Tree x={320} y={356} scale={0.72} tint="#63C279" />
          <Tree x={515} y={352} scale={0.68} tint="#77D088" />
          <Tree x={54} y={482} scale={0.92} tint="#56B66E" />
          <Tree x={946} y={302} scale={0.78} tint="#6BC97F" />

          {/* Pebbles & wildflowers */}
          <ellipse cx="268" cy="184" rx="8" ry="5" fill="#D5DEC8" />
          <ellipse cx="282" cy="190" rx="5" ry="3.5" fill="#E3EBD7" />
          <ellipse cx="670" cy="340" rx="9" ry="5.5" fill="#D5DEC8" />
          <ellipse cx="426" cy="494" rx="7" ry="4.5" fill="#D5DEC8" />

          <Flower x={226} y={182} color="#FFFFFF" />
          <Flower x={365} y={188} color="#F7C948" />
          <Flower x={658} y={188} color="#F497A9" />
          <Flower x={218} y={348} color="#FFFFFF" />
          <Flower x={412} y={362} color="#F497A9" />
          <Flower x={614} y={346} color="#F7C948" />
          <Flower x={260} y={498} color="#FFFFFF" />
          <Flower x={556} y={494} color="#F7C948" />
          <Flower x={886} y={192} color="#FFFFFF" />

          {/* Sparkling Badesee (Lake) */}
          <g transform={`translate(${LAKE_CENTER.x} ${LAKE_CENTER.y})`}>
            {/* Sandy shore */}
            <ellipse cx="0" cy="4" rx="112" ry="74" fill="#F4DCA9" />
            <ellipse cx="0" cy="2" rx="102" ry="65" fill="#C4EBF9" />
            {/* Deep turquoise water */}
            <ellipse cx="2" cy="2" rx="94" ry="58" fill="url(#eaLakeGrad)" />
            {/* Gentle water ripples */}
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
            {/* Lily pads */}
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
            {/* Reeds on shore */}
            <path
              d="M84 -36 Q90 -56 88 -66 M92 -30 Q100 -48 102 -58 M-86 30 Q-94 12 -98 2"
              stroke="#469959"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <ellipse cx="88" cy="-62" rx="3.5" ry="7" fill="#8E5D38" />
            {/* Wooden Badesee sign */}
            <g transform="translate(0 -76)">
              <rect x="-4" y="8" width="8" height="22" rx="3" fill="#9E6E47" />
              <rect
                x="-56"
                y="-16"
                width="112"
                height="28"
                rx="10"
                fill="#FFFDF7"
                stroke="#2B8BC7"
                strokeWidth="3"
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fontFamily="'Fredoka', sans-serif"
                fontSize="16"
                fontWeight="700"
                fill="#1D699B"
              >
                BADESEE
              </text>
            </g>
          </g>

          {/* Board tiles */}
          {board.map((tile, idx) => {
            const coord = tileCoords[idx];
            if (!coord || tile.type === 'lake') return null;

            if (tile.type === 'start') {
              return (
                <g key={tile.index} transform={`translate(${coord.x} ${coord.y})`}>
                  <ellipse cx="0" cy="3" rx="38" ry="26" fill="rgba(44,42,58,0.14)" />
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="36"
                    ry="24"
                    fill="#FFFDF7"
                    stroke="#58B970"
                    strokeWidth="4.5"
                  />
                  {/* Start badge below pad so stacked elephants never cover it */}
                  <g transform="translate(0 36)">
                    <rect
                      x="-32"
                      y="-12"
                      width="64"
                      height="24"
                      rx="12"
                      fill="#FFFDF7"
                      stroke="#58B970"
                      strokeWidth="2.5"
                    />
                    <text
                      x="0"
                      y="5"
                      textAnchor="middle"
                      fontFamily="'Fredoka', sans-serif"
                      fontSize="13.5"
                      fontWeight="700"
                      fill="#266A39"
                    >
                      START
                    </text>
                  </g>
                  {/* Little flag */}
                  <g transform="translate(-34 -42)">
                    <rect x="-2" y="0" width="4" height="36" rx="2" fill="#9E6E47" />
                    <path d="M2 2 L28 10 L2 20 Z" fill="#F06A68" stroke="#C44543" strokeWidth="1.5" />
                  </g>
                </g>
              );
            }

            const tileColor = tile.color ?? 'blue';
            const meta = TILE_COLOR_META[tileColor];
            const gaitTilt = idx % 2 === 0 ? -7 : 7;
            const rot = coord.angleDeg + gaitTilt;

            const isHighlighted = highlightedTile === tile.index;

            return (
              <g
                key={tile.index}
                transform={`translate(${coord.x} ${coord.y}) rotate(${rot}) scale(${tileScale})`}
                filter="url(#eaTileShadow)"
              >
                {isHighlighted && (
                  <circle
                    key={`pulse-${hopNonce}`}
                    cx="0"
                    cy="0"
                    r="24"
                    fill="none"
                    stroke="#FFFDF7"
                    strokeWidth="6"
                    className="ea-tile-pulse"
                  />
                )}
                {/* Big elephant footprint sole */}
                <ellipse
                  cx="-4"
                  cy="0"
                  rx="19"
                  ry="20"
                  fill={meta.hex}
                  stroke="#FFFDF7"
                  strokeWidth="3.2"
                />
                {/* 3 cute rounded toes pointing forward (+x) */}
                <circle cx="17" cy="-12" r="6.8" fill={meta.hex} stroke="#FFFDF7" strokeWidth="2.8" />
                <circle cx="21" cy="0" r="7.2" fill={meta.hex} stroke="#FFFDF7" strokeWidth="2.8" />
                <circle cx="17" cy="12" r="6.8" fill={meta.hex} stroke="#FFFDF7" strokeWidth="2.8" />
                {/* Inner soft highlight on sole */}
                <ellipse cx="-7" cy="-6" rx="7" ry="4.5" fill="#FFFFFF" opacity="0.28" transform="rotate(-20 -7 -6)" />
                {/* Subtle rim dot / number for parents */}
                <circle cx="-4" cy="1" r="9.5" fill={meta.darkHex} opacity="0.18" />
              </g>
            );
          })}

          {/* Game figure tokens (2.5D painter's order by y; hopping/tapped on top) */}
          {[...tokens]
            .sort((a, b) => {
              const aTop = hoppingIds.has(a.id) || tappedId === a.id ? 1 : 0;
              const bTop = hoppingIds.has(b.id) || tappedId === b.id ? 1 : 0;
              if (aTop !== bTop) return aTop - bTop;
              const posA = tokenPositions.get(a.id) ?? { x: 112, y: 128 };
              const posB = tokenPositions.get(b.id) ?? { x: 112, y: 128 };
              if (Math.abs(posA.y - posB.y) > 2) return posA.y - posB.y;
              const aActive = a.id === activeToken?.id ? 1 : 0;
              const bActive = b.id === activeToken?.id ? 1 : 0;
              return aActive - bActive;
            })
            .map((token) => {
              const pos = tokenPositions.get(token.id) ?? { x: 112, y: 128 };
              const isActive = token.id === activeToken?.id;
              return (
                <BoardFigurePiece
                  key={token.id}
                  token={token}
                  isActive={isActive}
                  isHopping={hoppingIds.has(token.id)}
                  isCelebrating={celebratingIds.has(token.id)}
                  isTapped={tappedId === token.id}
                  hopNonce={hopNonce}
                  x={pos.x}
                  y={pos.y}
                  onTap={handleTapToken}
                />
              );
            })}
        </svg>
      </div>

      {/* Bottom Active Turn Dock */}
      <section className="ea-dock" aria-label="Aktueller Spielzug">
        <div className="ea-dock-player">
          <div
            className="ea-dock-avatar"
            style={{
              backgroundColor: activePalette.lightHex,
              borderColor: activePalette.hex,
            }}
          >
            <FigureAvatar
              figure={activeFigure}
              color={activeToken?.color ?? activePlayer.elephantColor}
              size={52}
            />
          </div>

          <div className="ea-dock-info">
            <span className="ea-dock-kicker">{turnKicker}</span>
            <div className="ea-dock-name-row">
              <h2 className="ea-dock-name">{turnHeadline}</h2>
              {onSpeakTurn && (
                <button
                  type="button"
                  className="ea-dock-speak"
                  onClick={onSpeakTurn}
                  aria-label="Ansage vorlesen"
                  title="Nochmal vorlesen"
                >
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M11 5L6 9H3a1 1 0 00-1 1v4a1 1 0 001 1h3l5 4V5z"
                      fill="currentColor"
                    />
                    <path
                      d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </div>
            <span className="ea-dock-progress">
              {stepsRemaining === 0
                ? 'Fast am Badesee!'
                : `Noch ${stepsRemaining} ${stepsRemaining === 1 ? 'Feld' : 'Felder'} bis zum Badesee`}
            </span>
          </div>
        </div>

        <div className="ea-deck-wrap">
          <span className="ea-deck-layer is-back" aria-hidden="true" />
          <span className="ea-deck-layer is-mid" aria-hidden="true" />
          <button
            type="button"
            className="ea-deck-btn"
            onClick={onDrawCard}
          >
            <span className="ea-deck-icon" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <rect
                  x="4"
                  y="3"
                  width="20"
                  height="22"
                  rx="4"
                  fill="#FFFDF7"
                  stroke="#C44543"
                  strokeWidth="2"
                />
                <path
                  d="M14 8.5l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5L14 8.5z"
                  fill="#F5BD33"
                />
              </svg>
            </span>
            <span className="ea-deck-text">
              <span>Karte ziehen!</span>
              <span className="ea-deck-count">
                {drawPileCount} {drawPileCount === 1 ? 'Karte' : 'Karten'} im Stapel
              </span>
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
