import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';

export interface DrawingCanvasProps {
  className?: string;
}

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  color: string;
  widthRatio: number;
  points: Point[];
}

interface CrayonColor {
  name: string;
  hex: string;
}

const CRAYON_COLORS: CrayonColor[] = [
  { name: 'Schwarz', hex: '#2C2A3A' },
  { name: 'Rot', hex: '#EE5D5B' },
  { name: 'Blau', hex: '#3D95E0' },
  { name: 'Grün', hex: '#4CAF50' },
  { name: 'Gelb', hex: '#F5C428' },
  { name: 'Orange', hex: '#F58C38' },
  { name: 'Lila', hex: '#9B6BD6' },
  { name: 'Braun', hex: '#8D5B3C' },
];

interface BrushSize {
  id: 'small' | 'medium' | 'large';
  label: string;
  px: number;
  dotPx: number;
}

const BRUSH_SIZES: BrushSize[] = [
  { id: 'small', label: 'Klein', px: 6, dotPx: 9 },
  { id: 'medium', label: 'Mittel', px: 13, dotPx: 16 },
  { id: 'large', label: 'Groß', px: 24, dotPx: 24 },
];

const REFERENCE_DIMENSION = 520;
const ERASER_COLOR = '#FFFFFF';
const ERASER_MULTIPLIER = 1.65;

function EraserIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15.2 4.3L20.3 9.4C21.1 10.2 21.1 11.5 20.3 12.3L12.3 20.3C11.5 21.1 10.2 21.1 9.4 20.3L4.3 15.2C3.5 14.4 3.5 13.1 4.3 12.3L12.3 4.3C13.1 3.5 14.4 3.5 15.2 4.3Z"
        fill="#FFD4D8"
        stroke="#2C2A3A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M9.5 7.5L16.5 14.5" stroke="#2C2A3A" strokeWidth="2" />
      <path d="M6.5 20.5H20" stroke="#2C2A3A" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function UndoIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8.5 6.5L4 11L8.5 15.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 11H14C17.31 11 20 13.69 20 17V18"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4.5 7H19.5M9.5 7V5C9.5 4.45 9.95 4 10.5 4H13.5C14.05 4 14.5 4.45 14.5 5V7M6.5 7L7.5 19C7.6 19.83 8.3 20.5 9.14 20.5H14.86C15.7 20.5 16.4 19.83 16.5 19L17.5 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  width: number,
  height: number,
) {
  const { points, color, widthRatio } = stroke;
  if (points.length === 0) return;

  const minDim = Math.max(1, Math.min(width, height));
  const lineWidth = Math.max(2, widthRatio * minDim);

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (points.length === 1) {
    const p0 = points[0];
    ctx.beginPath();
    ctx.arc(p0.x * width, p0.y * height, lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(points[0].x * width, points[0].y * height);

  if (points.length === 2) {
    ctx.lineTo(points[1].x * width, points[1].y * height);
    ctx.stroke();
    return;
  }

  for (let i = 1; i < points.length - 1; i += 1) {
    const current = points[i];
    const next = points[i + 1];
    const midX = ((current.x + next.x) / 2) * width;
    const midY = ((current.y + next.y) / 2) * height;
    ctx.quadraticCurveTo(current.x * width, current.y * height, midX, midY);
  }

  const last = points[points.length - 1];
  ctx.lineTo(last.x * width, last.y * height);
  ctx.stroke();
}

export function DrawingCanvas({ className }: DrawingCanvasProps) {
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const canvasSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });

  const [strokeCount, setStrokeCount] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>(CRAYON_COLORS[0].hex);
  const [selectedBrush, setSelectedBrush] = useState<BrushSize>(BRUSH_SIZES[1]);
  const [isEraser, setIsEraser] = useState(false);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvasSizeRef.current;
    if (width <= 0 || height <= 0) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    for (const stroke of strokesRef.current) {
      drawStroke(ctx, stroke, width, height);
    }

    if (activeStrokeRef.current) {
      drawStroke(ctx, activeStrokeRef.current, width, height);
    }
  }, []);

  const syncCanvasSize = useCallback(() => {
    const surface = surfaceRef.current;
    const canvas = canvasRef.current;
    if (!surface || !canvas) return;

    const rect = surface.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 3);

    canvasSizeRef.current = { width, height };
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    renderCanvas();
  }, [renderCanvas]);

  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;

    syncCanvasSize();

    const observer = new ResizeObserver(() => {
      syncCanvasSize();
    });
    observer.observe(surface);

    return () => {
      observer.disconnect();
    };
  }, [syncCanvasSize]);

  const getNormalizedPoint = (e: ReactPointerEvent<HTMLCanvasElement>): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    return { x, y };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== null) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const point = getNormalizedPoint(e);
    if (!point) return;

    e.preventDefault();
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events where pointer capture isn't supported.
    }

    const effectivePx = isEraser ? selectedBrush.px * ERASER_MULTIPLIER : selectedBrush.px;
    activeStrokeRef.current = {
      color: isEraser ? ERASER_COLOR : selectedColor,
      widthRatio: effectivePx / REFERENCE_DIMENSION,
      points: [point],
    };

    renderCanvas();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const stroke = activeStrokeRef.current;
    if (!stroke) return;

    const point = getNormalizedPoint(e);
    if (!point) return;

    e.preventDefault();
    const prev = stroke.points[stroke.points.length - 1];
    if (prev) {
      const dx = point.x - prev.x;
      const dy = point.y - prev.y;
      if (dx * dx + dy * dy < 0.000004) return;
    }

    stroke.points.push(point);
    renderCanvas();
  };

  const finishStroke = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if pointer capture was already released.
    }

    activePointerIdRef.current = null;
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;

    if (finished && finished.points.length > 0) {
      strokesRef.current = [...strokesRef.current, finished];
      setStrokeCount(strokesRef.current.length);
    }

    renderCanvas();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    renderCanvas();
  };

  const handleClear = () => {
    if (strokesRef.current.length === 0 && !activeStrokeRef.current) return;
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    renderCanvas();
  };

  const handlePickColor = (hex: string) => {
    setSelectedColor(hex);
    setIsEraser(false);
  };

  return (
    <div className={className ? `tf-draw ${className}` : 'tf-draw'}>
      <div className="tf-draw-surface" ref={surfaceRef}>
        <canvas
          ref={canvasRef}
          className="tf-draw-canvas"
          aria-label="Zeichenfläche"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        />
      </div>

      <div className="tf-draw-toolbar" role="toolbar" aria-label="Malwerkzeuge">
        <div className="tf-draw-colors" aria-label="Farben">
          {CRAYON_COLORS.map((crayon) => {
            const isActive = !isEraser && selectedColor === crayon.hex;
            const swatchStyle = { '--swatch-color': crayon.hex } as CSSProperties;
            return (
              <button
                key={crayon.hex}
                type="button"
                className={isActive ? 'tf-color-swatch tf-color-swatch--active' : 'tf-color-swatch'}
                style={swatchStyle}
                onClick={() => handlePickColor(crayon.hex)}
                aria-label={crayon.name}
                aria-pressed={isActive}
                title={crayon.name}
              >
                <span className="tf-color-swatch-inner" />
              </button>
            );
          })}
        </div>

        <div className="tf-draw-controls">
          <div className="tf-brush-group" role="group" aria-label="Pinselgröße">
            {BRUSH_SIZES.map((brush) => {
              const active = selectedBrush.id === brush.id;
              return (
                <button
                  key={brush.id}
                  type="button"
                  className={
                    active
                      ? 'tf-tool-btn tf-tool-btn--brush tf-tool-btn--active'
                      : 'tf-tool-btn tf-tool-btn--brush'
                  }
                  onClick={() => setSelectedBrush(brush)}
                  aria-label={`Pinsel ${brush.label}`}
                  aria-pressed={active}
                  title={brush.label}
                >
                  <span
                    className="tf-brush-dot"
                    style={{
                      width: `${brush.dotPx}px`,
                      height: `${brush.dotPx}px`,
                      backgroundColor: isEraser ? '#8E8A9E' : selectedColor,
                    }}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={isEraser ? 'tf-tool-btn tf-tool-btn--active' : 'tf-tool-btn'}
            onClick={() => setIsEraser((prev) => !prev)}
            aria-label="Radiergummi"
            aria-pressed={isEraser}
            title="Radiergummi"
          >
            <EraserIcon />
            <span>Radierer</span>
          </button>

          <button
            type="button"
            className="tf-tool-btn"
            onClick={handleUndo}
            disabled={strokeCount === 0}
            aria-label="Letzten Strich rückgängig machen"
            title="Zurück"
          >
            <UndoIcon />
            <span>Zurück</span>
          </button>

          <button
            type="button"
            className="tf-tool-btn"
            onClick={handleClear}
            disabled={strokeCount === 0}
            aria-label="Alles löschen"
            title="Löschen"
          >
            <TrashIcon />
            <span>Löschen</span>
          </button>
        </div>
      </div>
    </div>
  );
}
