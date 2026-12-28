import type { CSSProperties } from 'react';
import { ELEPHANT_COLOR_META, TILE_COLOR_META } from '../data/cards';
import type { Player, TileColor } from '../types/game';

export interface EyesClosedOverlayProps {
  activePlayer: Player;
  otherPlayers: Player[];
  cardColor: TileColor;
  adultTimerSeconds?: number;
  onConfirmEyesClosed: () => void;
  onReplayVoice: () => void;
}

function ClockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

function ClosedEyesIcon({ color }: { color: string }) {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="13" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
      <path
        d="M6.8 14.2c1.4 2.4 4.1 2.4 5.4 0M15.8 14.2c1.4 2.4 4.1 2.4 5.4 0"
        fill="none"
        stroke="#2C2A3A"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M7.6 16.5l-1 1.4M10.4 16.8l.4 1.6M17.6 16.8l-.4 1.6M20.4 16.5l1 1.4"
        fill="none"
        stroke="#2C2A3A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FootprintIcon({ color }: { color: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
      <ellipse cx="14" cy="17.5" rx="7.2" ry="6.2" fill={color} />
      <circle cx="8" cy="9.2" r="2.6" fill={color} />
      <circle cx="14" cy="6.6" r="2.8" fill={color} />
      <circle cx="20" cy="9.2" r="2.6" fill={color} />
    </svg>
  );
}

function SpeakerIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

function EyeOpenIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M3 14C5.8 8.8 9.6 6.4 14 6.4C18.4 6.4 22.2 8.8 25 14C22.2 19.2 18.4 21.6 14 21.6C9.6 21.6 5.8 19.2 3 14Z"
        fill="#FFFFFF"
        fillOpacity="0.92"
        stroke="#2F7D45"
        strokeWidth="2"
      />
      <circle cx="14" cy="14" r="3.8" fill="#2F7D45" />
      <circle cx="15.2" cy="12.8" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}

export function EyesClosedOverlay({
  activePlayer,
  otherPlayers,
  cardColor,
  adultTimerSeconds,
  onConfirmEyesClosed,
  onReplayVoice,
}: EyesClosedOverlayProps) {
  const colorMeta = TILE_COLOR_META[cardColor];
  const hasAdultTimer = adultTimerSeconds !== undefined && adultTimerSeconds > 0;

  const frameStyle = {
    '--eyes-accent': colorMeta.hex,
  } as CSSProperties;

  const targetStyle = {
    '--target-color': colorMeta.hex,
    '--target-bg': colorMeta.lightHex,
  } as CSSProperties;

  return (
    <div
      className="tf-overlay tf-overlay--meadow"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tf-eyes-heading"
    >
      <div className="tf-panel tf-eyes-panel">
        <div className="tf-eyes-hero">
          <div className="tf-eyes-frame" style={frameStyle}>
            <img
              className="tf-eyes-img"
              src="./ui/eyes-closed-elephant.svg"
              alt="Elefant hält sich die Augen zu"
            />
          </div>

          <div className="tf-eyes-copy">
            <h1 id="tf-eyes-heading" className="tf-heading">
              STOPP! Augen zuhalten!
            </h1>

            <p className="tf-subtitle">
              <span className="tf-eyes-highlight">{activePlayer.name}</span> ist an der Reihe und
              darf schauen. Bitte nicht hinschauen:
            </p>

            {otherPlayers.length > 0 && (
              <div className="tf-eyes-players" aria-label="Bitte Augen zuhalten">
                {otherPlayers.map((player) => {
                  const meta = ELEPHANT_COLOR_META[player.elephantColor];
                  const pillStyle = {
                    '--player-bg': meta.lightHex,
                    '--player-border': meta.hex,
                  } as CSSProperties;
                  return (
                    <span key={player.id} className="tf-eyes-player-pill" style={pillStyle}>
                      <ClosedEyesIcon color={meta.hex} />
                      <span>{player.name}</span>
                    </span>
                  );
                })}
              </div>
            )}

            <div className="tf-eyes-badges">
              <div className="tf-eyes-target-badge" style={targetStyle}>
                <FootprintIcon color={colorMeta.hex} />
                <span>Ziel: nächstes {colorMeta.name}-Feld</span>
              </div>

              {hasAdultTimer && (
                <div className="tf-timer-pill-adult" role="note">
                  <ClockIcon />
                  <span>Zeitlimit: {adultTimerSeconds} s (Erwachsene)</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="tf-eyes-actions">
          <button type="button" className="tf-btn tf-btn--soft" onClick={onReplayVoice}>
            <SpeakerIcon />
            <span>Nochmals vorlesen</span>
          </button>

          <button
            type="button"
            className="tf-btn tf-btn--green tf-btn--giant"
            onClick={onConfirmEyesClosed}
          >
            <EyeOpenIcon />
            <span>Alle haben die Augen zu – Karte zeigen!</span>
          </button>
        </div>
      </div>
    </div>
  );
}
