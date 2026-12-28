import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ELEPHANT_COLOR_META, TILE_COLOR_META } from '../data/cards';
import { FIGURE_META_MAP } from '../data/figures';
import { BOARD_THEME_MAP } from '../data/boards';
import type { BoardTheme, BoardTile, ElephantToken, GameMode, Player } from '../types/game';
import { BoardScenery, ThemedTile } from './boards/BoardScenery';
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
  boardTheme?: BoardTheme;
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
  if (count === 4) {
    return [
      { x: -40, y: -20 },
      { x: 40, y: -20 },
      { x: -22, y: 14 },
      { x: 22, y: 14 },
    ];
  }
  // 5..10 tokens: neat multi-row staggered grid so every figure stays visible
  const cols = count <= 6 ? 3 : count <= 8 ? 4 : 5;
  const rows = Math.ceil(count / cols);
  const dx = count <= 6 ? 36 : count <= 8 ? 30 : 25;
  const dy = 28;
  const result: Point2D[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const itemsInRow = row === rows - 1 ? count - row * cols : cols;
    const x = (col - (itemsInRow - 1) / 2) * dx;
    const y = (row - (rows - 1) / 2) * dy - 6;
    result.push({ x, y });
  }
  return result;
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
  if (count === 4) {
    return [
      { x: -42, y: -12 },
      { x: 16, y: -18 },
      { x: -24, y: 18 },
      { x: 36, y: 14 },
    ];
  }
  const cols = count <= 6 ? 3 : count <= 8 ? 4 : 5;
  const rows = Math.ceil(count / cols);
  const dx = count <= 6 ? 44 : count <= 8 ? 36 : 30;
  const dy = 28;
  const result: Point2D[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const itemsInRow = row === rows - 1 ? count - row * cols : cols;
    const x = (col - (itemsInRow - 1) / 2) * dx;
    const y = (row - (rows - 1) / 2) * dy;
    result.push({ x, y });
  }
  return result;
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
  boardTheme = 'meadow',
}: GameBoardProps) {
  const themeMeta = BOARD_THEME_MAP[boardTheme] ?? BOARD_THEME_MAP.meadow;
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
    // and the final lake tile anchors cleanly inside the themed goal landmark.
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
    if (mode === 'one-vs-all') {
      return `${activePlayer.name} macht vor!`;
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
    if (mode === 'one-vs-all') {
      return `Erklärer · ${activeFigureName}`;
    }
    return activeFigureName;
  }, [mode, activeToken, activeFigureName, players.length]);

  const activePalette = ELEPHANT_COLOR_META[activeToken?.color ?? activePlayer.elephantColor];
  const lastIndex = Math.max(1, board.length - 1);
  const stepsRemaining = Math.max(0, lastIndex - (activeToken?.position ?? 0));

  return (
    <div className="ea-board-screen">
      <div
        className="ea-board-frame"
        style={{
          backgroundColor: themeMeta.frameBg,
          boxShadow: `var(--shadow-lift), inset 0 0 0 2px ${themeMeta.frameRing}`,
        }}
      >
        <svg
          viewBox="0 0 1000 540"
          className="ea-board-svg"
          role="img"
          aria-label={`Spielbrett ${themeMeta.name}: Der Weg ${themeMeta.goalTo.replace(/^bis /, '')}`}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <filter id="eaTileShadow" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="0" dy="4" stdDeviation="2.2" floodColor="#2C2A3A" floodOpacity="0.2" />
            </filter>
          </defs>

          <BoardScenery theme={boardTheme} pathD={pathD} finishCenter={LAKE_CENTER} />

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
                    stroke={themeMeta.startBorder}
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
                      stroke={themeMeta.startBorder}
                      strokeWidth="2.5"
                    />
                    <text
                      x="0"
                      y="5"
                      textAnchor="middle"
                      fontFamily="'Fredoka', sans-serif"
                      fontSize="13.5"
                      fontWeight="700"
                      fill={themeMeta.startText}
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
            // Footprints follow the trail direction; symbol tiles stay mostly upright.
            const rot =
              themeMeta.tileStyle === 'footprint' ? coord.angleDeg + gaitTilt : gaitTilt * 0.8;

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
                <ThemedTile style={themeMeta.tileStyle} hex={meta.hex} darkHex={meta.darkHex} />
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
                ? 'Fast im Ziel!'
                : `Noch ${stepsRemaining} ${stepsRemaining === 1 ? 'Feld' : 'Felder'} ${themeMeta.goalTo}`}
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
