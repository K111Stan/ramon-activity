import type { CSSProperties } from 'react';
import { CATEGORY_LABELS, ELEPHANT_COLOR_META, TILE_COLOR_META } from '../data/cards';
import type { ActivityType, GameCard, Player } from '../types/game';

export interface CardRevealModalProps {
  card: GameCard;
  activePlayer: Player;
  isAdult: boolean;
  effectiveTimerSeconds: number;
  onSelectActivity: (activity: ActivityType) => void;
  onSkipCard: () => void;
  onSpeakWord: () => void;
}

function ClockIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.25" fill="#FFFFFF" stroke="currentColor" strokeWidth="2.3" />
      <path
        d="M12 7.2V12L15.4 13.8"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SpeakerIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4.5 9.5H8.5L13.5 5.2V18.8L8.5 14.5H4.5C3.95 14.5 3.5 14.05 3.5 13.5V10.5C3.5 9.95 3.95 9.5 4.5 9.5Z"
        fill="currentColor"
      />
      <path
        d="M16.5 8.5C17.8 9.8 17.8 14.2 16.5 15.5M19.2 6.2C21.8 8.8 21.8 15.2 19.2 17.8"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LockSparkIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="3" fill="#E39D25" />
      <path
        d="M8.5 10V7.6C8.5 5.6 10.1 4 12 4C13.9 4 15.5 5.6 15.5 7.6V10"
        stroke="#8C5B0B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="12" cy="15" r="1.6" fill="#FFF8E6" />
    </svg>
  );
}

function RefreshCardIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19.5 12C19.5 16.14 16.14 19.5 12 19.5C9.24 19.5 6.84 18 5.54 15.78M4.5 12C4.5 7.86 7.86 4.5 12 4.5C14.76 4.5 17.16 6 18.46 8.22"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M18.6 4.4V8.5H14.5M5.4 19.6V15.5H9.5"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MimeIcon() {
  return (
    <svg className="tf-choice-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#FFE0DC" stroke="#EE5D5B" strokeWidth="3" />
      <circle cx="32" cy="18" r="7" fill="#FFD19B" stroke="#2C2A3A" strokeWidth="2.4" />
      <circle cx="29.5" cy="17.2" r="1.1" fill="#2C2A3A" />
      <circle cx="34.5" cy="17.2" r="1.1" fill="#2C2A3A" />
      <path d="M29.4 20.6c1.4 1.5 3.8 1.5 5.2 0" stroke="#2C2A3A" strokeWidth="2" strokeLinecap="round" />
      <path d="M32 25v14" stroke="#EE5D5B" strokeWidth="6" strokeLinecap="round" />
      <path
        d="M18 22l9 9M46 21l-9 10"
        stroke="#EE5D5B"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="17" cy="21" r="3" fill="#FFD19B" stroke="#2C2A3A" strokeWidth="1.8" />
      <circle cx="47" cy="20" r="3" fill="#FFD19B" stroke="#2C2A3A" strokeWidth="1.8" />
      <path
        d="M27 39l-6 11M37 39l7 10"
        stroke="#3A8F50"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M12 31l3 1M52 29l-3 1M13 13l2.5 2.5"
        stroke="#F5B32E"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ExplainIcon() {
  return (
    <svg className="tf-choice-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#FFF0C2" stroke="#E6B42C" strokeWidth="3" />
      <path
        d="M14 27C14 19.8 20.8 15 30 15C39.2 15 46 19.8 46 27C46 34.2 39.2 39 30 39H25L16.5 45.5L18.5 36.7C15.6 34.3 14 30.9 14 27Z"
        fill="#FFFFFF"
        stroke="#CC9A18"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="27" r="2.6" fill="#EE5D5B" />
      <circle cx="31.5" cy="27" r="2.6" fill="#58B970" />
      <circle cx="39" cy="27" r="2.6" fill="#4EA3E3" />
      <path
        d="M49 23c2.4 2.2 2.4 6.2 0 8.4M53 19c4 3.8 4 12.6 0 16.4"
        stroke="#CC9A18"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DrawIcon() {
  return (
    <svg className="tf-choice-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#DCEFFC" stroke="#4EA3E3" strokeWidth="3" />
      <path
        d="M15 47C21 44 24 49 30 46C35 43.5 39 48 48 44"
        stroke="#4EA3E3"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <g transform="rotate(-38 33 29)">
        <rect x="25" y="13" width="16" height="28" rx="4" fill="#F7C948" stroke="#2C2A3A" strokeWidth="2.4" />
        <rect x="25" y="19" width="16" height="16" fill="#EE5D5B" stroke="#2C2A3A" strokeWidth="2" />
        <path d="M25 41L33 52L41 41Z" fill="#FFD9A8" stroke="#2C2A3A" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M30 47.8L33 52L36 47.8Z" fill="#2C2A3A" />
      </g>
    </svg>
  );
}

interface ActivityChoiceDef {
  activity: ActivityType;
  title: string;
  desc: string;
}

const ACTIVITY_CHOICES: ActivityChoiceDef[] = [
  { activity: 'mime', title: 'Pantomime', desc: 'Vormachen ohne Ton' },
  { activity: 'explain', title: 'Erklären', desc: 'Mit Worten beschreiben' },
  { activity: 'draw', title: 'Zeichnen', desc: 'Auf dem Tablet malen' },
];

export function CardRevealModal({
  card,
  activePlayer,
  isAdult,
  effectiveTimerSeconds,
  onSelectActivity,
  onSkipCard,
  onSpeakWord,
}: CardRevealModalProps) {
  const colorMeta = TILE_COLOR_META[card.color];
  const playerMeta = ELEPHANT_COLOR_META[activePlayer.elephantColor];

  const cardStyle = {
    '--card-accent': colorMeta.hex,
    '--card-accent-dark': colorMeta.darkHex,
    '--card-accent-light': colorMeta.lightHex,
  } as CSSProperties;

  return (
    <div
      className="tf-overlay tf-overlay--dim"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tf-reveal-word"
    >
      <div className="tf-panel tf-reveal-panel">
        <div className="tf-reveal-topbar">
          <span className="tf-pill tf-pill--privacy">
            <LockSparkIcon />
            <span
              className="tf-dot"
              style={{ backgroundColor: playerMeta.hex }}
              aria-hidden="true"
            />
            <span>Nur für {activePlayer.name}!</span>
          </span>

          <button type="button" className="tf-btn tf-btn--ghost" onClick={onSkipCard}>
            <RefreshCardIcon />
            <span>Andere Karte</span>
          </button>
        </div>

        <div className="tf-reveal-layout">
          <div className="tf-story-card" style={cardStyle}>
            <div className="tf-story-card-header">
              <span className="tf-pill">{CATEGORY_LABELS[card.category]}</span>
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
                <span>{colorMeta.name}</span>
              </span>
            </div>

            <div className="tf-story-card-img-wrap">
              <img className="tf-story-card-img" src={card.imagePath} alt={card.word} />
            </div>

            <div className="tf-story-card-word-row">
              <h2 id="tf-reveal-word" className="tf-word">
                {card.word}
              </h2>
              <button
                type="button"
                className="tf-btn tf-btn--blue tf-btn--round"
                onClick={onSpeakWord}
                aria-label={`${card.word} vorlesen`}
                title="Wort vorlesen"
              >
                <SpeakerIcon />
              </button>
            </div>
          </div>

          <div className="tf-reveal-choices-col">
            {isAdult && effectiveTimerSeconds > 0 && (
              <div className="tf-adult-timer-banner" role="alert">
                <div className="tf-adult-timer-banner-title">
                  <ClockIcon size={24} />
                  <span>Zeitvorgabe: {effectiveTimerSeconds} Sekunden!</span>
                </div>
                <p className="tf-adult-timer-banner-sub">
                  Erwachsenen-Runde – schneller lösen! Bei 0:00 ist die Aufgabe vorbei.
                </p>
              </div>
            )}

            {!isAdult && effectiveTimerSeconds > 0 && (
              <span className="tf-pill tf-child-timer-hint">
                <ClockIcon size={18} />
                <span>Sanduhr: {effectiveTimerSeconds} s</span>
              </span>
            )}

            <h3 className="tf-choice-heading">Wie möchtest du es zeigen?</h3>
            <div className="tf-choice-list">
              {ACTIVITY_CHOICES.map((choice) => (
                <button
                  key={choice.activity}
                  type="button"
                  className={`tf-choice-card tf-choice-card--${choice.activity}`}
                  onClick={() => onSelectActivity(choice.activity)}
                >
                  {choice.activity === 'mime' && <MimeIcon />}
                  {choice.activity === 'explain' && <ExplainIcon />}
                  {choice.activity === 'draw' && <DrawIcon />}
                  <div className="tf-choice-card-text">
                    <span className="tf-choice-title">{choice.title}</span>
                    <span className="tf-choice-desc">{choice.desc}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
