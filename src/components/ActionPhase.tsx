import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { ELEPHANT_COLOR_META, TILE_COLOR_META } from '../data/cards';
import type { ActivityType, GameCard, Player } from '../types/game';
import { DrawingCanvas } from './DrawingCanvas';

export interface ActionPhaseProps {
  card: GameCard;
  activity: ActivityType;
  activePlayer: Player;
  timerSeconds: number;
  isAdult: boolean;
  onResolveRound: (guessed: boolean) => void;
  onSpeakWord: () => void;
  onTimerEnd: () => void;
  onTimerTick?: () => void;
}

const ACTIVITY_LABELS: Record<ActivityType, string> = {
  mime: 'Pantomime',
  explain: 'Erklären',
  draw: 'Zeichnen',
};

function EyePeekIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.5 12C5 7.6 8.3 5.5 12 5.5C15.7 5.5 19 7.6 21.5 12C19 16.4 15.7 18.5 12 18.5C8.3 18.5 5 16.4 2.5 12Z"
        stroke="currentColor"
        strokeWidth="2.2"
        fill="#FFFFFF"
      />
      <circle cx="12" cy="12" r="3.1" fill="currentColor" />
    </svg>
  );
}

function SpeakerIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4.5 9.5H8.5L13.5 5.2V18.8L8.5 14.5H4.5C3.95 14.5 3.5 14.05 3.5 13.5V10.5C3.5 9.95 3.95 9.5 4.5 9.5Z"
        fill="currentColor"
      />
      <path
        d="M16.5 8.5C17.8 9.8 17.8 14.2 16.5 15.5M19.2 6.2C21.8 8.8 21.8 15.2 19.2 17.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4.5 12.5L9.5 17.5L19.5 7.5"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CrossSoftIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"
        stroke="currentColor"
        strokeWidth="3.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MimeStageSvg() {
  return (
    <svg className="tf-story-stage-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
      <circle cx="90" cy="90" r="82" fill="#FFE6E0" stroke="#EE5D5B" strokeWidth="6" />
      <circle cx="90" cy="48" r="20" fill="#FFD19B" stroke="#2C2A3A" strokeWidth="4.5" />
      <circle cx="83" cy="46" r="3" fill="#2C2A3A" />
      <circle cx="97" cy="46" r="3" fill="#2C2A3A" />
      <path d="M82 55c4.5 5 11.5 5 16 0" stroke="#2C2A3A" strokeWidth="4" strokeLinecap="round" />
      <path d="M90 68v42" stroke="#EE5D5B" strokeWidth="18" strokeLinecap="round" />
      <path d="M44 58l34 26M136 52l-34 32" stroke="#EE5D5B" strokeWidth="13" strokeLinecap="round" />
      <circle cx="40" cy="54" r="9" fill="#FFD19B" stroke="#2C2A3A" strokeWidth="4" />
      <circle cx="140" cy="48" r="9" fill="#FFD19B" stroke="#2C2A3A" strokeWidth="4" />
      <path d="M77 110l-18 32M103 110l21 29" stroke="#3A8F50" strokeWidth="13" strokeLinecap="round" />
      <path
        d="M27 88l10 3M153 84l-10 3M34 30l8 8M146 28l-8 8"
        stroke="#F5B32E"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ExplainStageSvg() {
  return (
    <svg className="tf-story-stage-svg" viewBox="0 0 180 180" fill="none" aria-hidden="true">
      <circle cx="90" cy="90" r="82" fill="#FFF3C9" stroke="#E6B42C" strokeWidth="6" />
      <path
        d="M32 78C32 54 55 38 86 38C117 38 140 54 140 78C140 102 117 118 86 118H70L44 139L50 110C39 102 32 91 32 78Z"
        fill="#FFFFFF"
        stroke="#CC9A18"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <circle cx="64" cy="78" r="9" fill="#EE5D5B" />
      <circle cx="88" cy="78" r="9" fill="#58B970" />
      <circle cx="112" cy="78" r="9" fill="#4EA3E3" />
      <path
        d="M148 64c8 7 8 21 0 28M160 52c13 13 13 39 0 52"
        stroke="#CC9A18"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function formatSeconds(ms: number): string {
  const secs = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function ActionPhase({
  card,
  activity,
  activePlayer,
  timerSeconds,
  isAdult,
  onResolveRound,
  onSpeakWord,
  onTimerEnd,
  onTimerTick,
}: ActionPhaseProps) {
  const colorMeta = TILE_COLOR_META[card.color];
  const playerMeta = ELEPHANT_COLOR_META[activePlayer.elephantColor];

  const [isPeeking, setIsPeeking] = useState(false);
  const peekPointerIdRef = useRef<number | null>(null);
  const totalMs = timerSeconds * 1000;
  const [remainingMs, setRemainingMs] = useState(totalMs);
  const timerEndedRef = useRef(false);
  const lastTickedSecRef = useRef<number | null>(null);
  const autoFailTimerRef = useRef<number | null>(null);
  const resolvedRef = useRef(false);

  const onTimerEndRef = useRef(onTimerEnd);
  onTimerEndRef.current = onTimerEnd;
  const onTimerTickRef = useRef(onTimerTick);
  onTimerTickRef.current = onTimerTick;
  const onResolveRoundRef = useRef(onResolveRound);
  onResolveRoundRef.current = onResolveRound;

  const clearAutoFailTimer = () => {
    if (autoFailTimerRef.current !== null) {
      window.clearTimeout(autoFailTimerRef.current);
      autoFailTimerRef.current = null;
    }
  };

  useEffect(() => {
    setRemainingMs(timerSeconds * 1000);
    timerEndedRef.current = false;
    lastTickedSecRef.current = null;
    resolvedRef.current = false;
    clearAutoFailTimer();

    if (timerSeconds <= 0) {
      return () => {
        clearAutoFailTimer();
      };
    }

    const endTime = Date.now() + timerSeconds * 1000;
    const intervalId = window.setInterval(() => {
      const next = Math.max(0, endTime - Date.now());
      setRemainingMs(next);

      if (isAdult && next > 0) {
        const remainingSec = Math.ceil(next / 1000);
        if (remainingSec <= 5 && remainingSec >= 1 && lastTickedSecRef.current !== remainingSec) {
          lastTickedSecRef.current = remainingSec;
          onTimerTickRef.current?.();
        }
      }

      if (next === 0 && !timerEndedRef.current) {
        timerEndedRef.current = true;
        window.clearInterval(intervalId);
        onTimerEndRef.current();

        if (isAdult && !resolvedRef.current) {
          autoFailTimerRef.current = window.setTimeout(() => {
            autoFailTimerRef.current = null;
            if (!resolvedRef.current) {
              resolvedRef.current = true;
              onResolveRoundRef.current(false);
            }
          }, 900);
        }
      }
    }, 250);

    return () => {
      window.clearInterval(intervalId);
      clearAutoFailTimer();
    };
  }, [timerSeconds, card.id, isAdult]);

  // Safety guarantee: never leave the secret peek card open if focus leaves or the holding finger lifts.
  useEffect(() => {
    if (!isPeeking) return;
    const stopAllPeek = () => {
      peekPointerIdRef.current = null;
      setIsPeeking(false);
    };
    const handlePointerEnd = (e: PointerEvent) => {
      if (peekPointerIdRef.current === null || e.pointerId === peekPointerIdRef.current) {
        peekPointerIdRef.current = null;
        setIsPeeking(false);
      }
    };
    window.addEventListener('blur', stopAllPeek);
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
    return () => {
      window.removeEventListener('blur', stopAllPeek);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [isPeeking]);

  const startPeek = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    peekPointerIdRef.current = e.pointerId;
    setIsPeeking(true);
  };

  const stopPeek = (e?: ReactPointerEvent<HTMLButtonElement>) => {
    if (!e || peekPointerIdRef.current === null || e.pointerId === peekPointerIdRef.current) {
      peekPointerIdRef.current = null;
      setIsPeeking(false);
    }
  };

  const progress = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0;
  const timerDone = timerSeconds > 0 && remainingMs === 0;
  const timerUrgent = isAdult && timerSeconds > 0 && remainingMs > 0 && remainingMs <= 5000;
  const timerColor = timerUrgent
    ? '#EE5D5B'
    : progress > 0.45
      ? '#58B970'
      : progress > 0.18
        ? '#F2B938'
        : '#EE8444';

  const handleResolveClick = (guessed: boolean) => {
    if (resolvedRef.current) return;
    if (guessed && isAdult && timerDone) return;
    resolvedRef.current = true;
    clearAutoFailTimer();
    onResolveRound(guessed);
  };

  const timerClassName = timerDone
    ? isAdult
      ? 'tf-timer tf-timer--done tf-timer--adult-done'
      : 'tf-timer tf-timer--done'
    : timerUrgent
      ? 'tf-timer tf-timer--urgent'
      : 'tf-timer';

  const peekCardStyle = {
    '--card-accent': colorMeta.hex,
    '--card-accent-light': colorMeta.lightHex,
  } as CSSProperties;

  return (
    <div className="tf-action-screen">
      <header className="tf-action-header">
        <div className="tf-action-title-group">
          <h1 className="tf-action-title">Augen auf! Jetzt wird geraten!</h1>
          <div className="tf-action-badges">
            <span
              className="tf-pill"
              style={{
                backgroundColor: playerMeta.lightHex,
                borderColor: playerMeta.hex,
              }}
            >
              <span
                className="tf-dot"
                style={{ backgroundColor: playerMeta.hex }}
                aria-hidden="true"
              />
              <span>{activePlayer.name}</span>
            </span>

            {isAdult && timerSeconds > 0 && (
              <span className="tf-pill tf-pill--adult">Erwachsener · Schnellrunde</span>
            )}

            <span className="tf-pill tf-pill--uppercase">{ACTIVITY_LABELS[activity]}</span>

            <span
              className="tf-pill"
              style={{
                backgroundColor: colorMeta.lightHex,
                borderColor: colorMeta.hex,
              }}
            >
              <span
                className="tf-dot"
                style={{ backgroundColor: colorMeta.hex }}
                aria-hidden="true"
              />
              <span>{colorMeta.name}-Feld</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          className={isPeeking ? 'tf-peek-btn tf-peek-btn--active' : 'tf-peek-btn'}
          onPointerDown={startPeek}
          onPointerUp={stopPeek}
          onPointerLeave={stopPeek}
          onPointerCancel={stopPeek}
          onContextMenu={(e) => e.preventDefault()}
          aria-pressed={isPeeking}
        >
          <EyePeekIcon />
          <span>Spicken</span>
        </button>
      </header>

      {timerSeconds > 0 && (
        <div className={timerClassName} role="status" aria-live="polite">
          {timerDone ? (
            <span className="tf-timer-done-msg">
              {isAdult ? 'Zeit abgelaufen!' : 'Zeit um – ihr dürft aber noch zu Ende raten!'}
            </span>
          ) : (
            <>
              <div className="tf-timer-track" aria-hidden="true">
                <div
                  className="tf-timer-fill"
                  style={{
                    width: `${progress * 100}%`,
                    backgroundColor: timerColor,
                  }}
                />
              </div>
              <span className="tf-timer-label">{formatSeconds(remainingMs)}</span>
            </>
          )}
        </div>
      )}

      <div className="tf-action-stage">
        {activity === 'draw' && <DrawingCanvas className="tf-action-canvas" />}

        {activity === 'mime' && (
          <section className="tf-story-stage tf-story-stage--mime">
            <MimeStageSvg />
            <h2 className="tf-story-stage-title">Pantomime!</h2>
            <p className="tf-story-stage-tip">
              Ohne Ton vormachen! Zeige es mit Händen, Füßen und lustigen Gesichtern.
            </p>
            <div className="tf-story-stage-callout">
              <span
                className="tf-dot"
                style={{ backgroundColor: playerMeta.hex }}
                aria-hidden="true"
              />
              <span>{activePlayer.name} macht vor</span>
            </div>
          </section>
        )}

        {activity === 'explain' && (
          <section className="tf-story-stage tf-story-stage--explain">
            <ExplainStageSvg />
            <h2 className="tf-story-stage-title">Erklären!</h2>
            <p className="tf-story-stage-tip">
              Beschreibe es mit anderen Worten – aber verrate das gesuchte Wort nicht!
            </p>
            <div className="tf-story-stage-callout">
              <span
                className="tf-dot"
                style={{ backgroundColor: playerMeta.hex }}
                aria-hidden="true"
              />
              <span>{activePlayer.name} erklärt</span>
            </div>
          </section>
        )}
      </div>

      <footer className="tf-action-footer">
        <button
          type="button"
          className="tf-btn tf-btn--amber"
          onClick={() => handleResolveClick(false)}
        >
          <CrossSoftIcon />
          <span>Nicht erraten</span>
        </button>

        <button
          type="button"
          className="tf-btn tf-btn--green"
          disabled={isAdult && timerDone}
          onClick={() => handleResolveClick(true)}
        >
          <CheckIcon />
          <span>Erraten!</span>
        </button>
      </footer>

      {isPeeking && (
        <>
          <div className="tf-peek-backdrop" aria-hidden="true" />
          <div
            className="tf-peek-popover"
            style={peekCardStyle}
            role="dialog"
            aria-label="Spickzettel"
          >
            <img className="tf-peek-img" src={card.imagePath} alt={card.word} />
            <div className="tf-peek-word-row">
              <span className="tf-word">{card.word}</span>
              <button
                type="button"
                className="tf-btn tf-btn--blue tf-btn--round"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onSpeakWord();
                }}
                aria-label={`${card.word} vorlesen`}
              >
                <SpeakerIcon />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
