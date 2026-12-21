import type { CSSProperties } from 'react';
import { ELEPHANT_COLOR_META, TILE_COLOR_META } from '../data/cards';
import type { ElephantToken, GameCard, GameMode, Player, RoundResultInfo } from '../types/game';

export interface RoundResultOverlayProps {
  pendingGuesserSelection: boolean;
  card: GameCard | null;
  activePlayer: Player;
  otherPlayers: Player[];
  roundResult: RoundResultInfo | null;
  tokens: ElephantToken[];
  mode: GameMode;
  onConfirmGuesser: (guesserPlayerId?: string) => void;
  onContinue: () => void;
  onSpeakWord: () => void;
}

function MiniElephantIcon({ hex, darkHex, earHex }: { hex: string; darkHex: string; earHex: string }) {
  return (
    <svg width="46" height="42" viewBox="0 0 56 50" fill="none" aria-hidden="true">
      <ellipse cx="14" cy="25" rx="10" ry="12" fill={earHex} stroke={darkHex} strokeWidth="2.5" />
      <ellipse cx="42" cy="25" rx="10" ry="12" fill={earHex} stroke={darkHex} strokeWidth="2.5" />
      <circle cx="28" cy="24" r="16" fill={hex} stroke={darkHex} strokeWidth="2.5" />
      <path
        d="M25 27C25 35 24 41 29 44C32 45.8 35 43.2 33 40"
        fill={hex}
        stroke={darkHex}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22.5" cy="21.5" r="2.2" fill="#2C2A3A" />
      <circle cx="33.5" cy="21.5" r="2.2" fill="#2C2A3A" />
      <circle cx="23.2" cy="20.8" r="0.8" fill="#FFFFFF" />
      <circle cx="34.2" cy="20.8" r="0.8" fill="#FFFFFF" />
    </svg>
  );
}

function SpeakerIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

function ArrowRightIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12H19M13 6L19 12L13 18"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const CONFETTI_PIECES = [
  { left: '6%', color: '#EE5D5B', delay: '0s' },
  { left: '16%', color: '#F7C948', delay: '0.35s' },
  { left: '28%', color: '#58B970', delay: '0.15s' },
  { left: '42%', color: '#4EA3E3', delay: '0.55s' },
  { left: '56%', color: '#EE5D5B', delay: '0.25s' },
  { left: '70%', color: '#F7C948', delay: '0.6s' },
  { left: '82%', color: '#58B970', delay: '0.1s' },
  { left: '92%', color: '#4EA3E3', delay: '0.45s' },
];

export function RoundResultOverlay({
  pendingGuesserSelection,
  card,
  activePlayer,
  otherPlayers,
  roundResult,
  tokens,
  mode,
  onConfirmGuesser,
  onContinue,
  onSpeakWord,
}: RoundResultOverlayProps) {
  // Case A: Ask who guessed the word before revealing final movement.
  if (pendingGuesserSelection && card) {
    return (
      <div
        className="tf-overlay tf-overlay--dim"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tf-guesser-heading"
      >
        <div className="tf-panel tf-result-panel">
          <h2 id="tf-guesser-heading" className="tf-heading tf-heading--celebrate">
            Super! Wer hat es erraten?
          </h2>
          <p className="tf-subtitle">
            Tippt auf das Kind, das {activePlayer.name}s Wort erraten hat!
          </p>

          {otherPlayers.length > 0 && (
            <div className="tf-guesser-grid">
              {otherPlayers.map((player) => {
                const meta = ELEPHANT_COLOR_META[player.elephantColor];
                const btnStyle = {
                  '--player-bg': meta.lightHex,
                  '--player-border': meta.hex,
                  '--player-dark': meta.darkHex,
                } as CSSProperties;
                return (
                  <button
                    key={player.id}
                    type="button"
                    className="tf-guesser-btn"
                    style={btnStyle}
                    onClick={() => onConfirmGuesser(player.id)}
                  >
                    <MiniElephantIcon
                      hex={meta.hex}
                      darkHex={meta.darkHex}
                      earHex={meta.earHex}
                    />
                    <span>{player.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            className="tf-btn tf-btn--soft"
            onClick={() => onConfirmGuesser(undefined)}
          >
            <span>Nur Erklärer vorziehen</span>
          </button>
        </div>
      </div>
    );
  }

  // Case B: Show revealed card and which elephant(s) jumped forward.
  if (!roundResult) {
    return null;
  }

  const resultCard = roundResult.card;
  const colorMeta = TILE_COLOR_META[resultCard.color];
  const cardStyle = {
    '--card-accent': colorMeta.hex,
    '--card-accent-dark': colorMeta.darkHex,
    '--card-accent-light': colorMeta.lightHex,
  } as CSSProperties;

  const movedTokens = roundResult.movedTokenIds
    .map((id) => tokens.find((t) => t.id === id))
    .filter((token): token is ElephantToken => token !== undefined);

  const playerLookup = new Map<string, Player>();
  playerLookup.set(activePlayer.id, activePlayer);
  for (const player of otherPlayers) {
    playerLookup.set(player.id, player);
  }

  const actorName = playerLookup.get(roundResult.actorPlayerId)?.name ?? activePlayer.name;
  const guesserName = roundResult.guesserPlayerId
    ? playerLookup.get(roundResult.guesserPlayerId)?.name
    : undefined;

  return (
    <div
      className="tf-overlay tf-overlay--dim"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tf-result-heading"
    >
      <div className="tf-panel tf-result-panel">
        {roundResult.guessed && (
          <div className="tf-confetti" aria-hidden="true">
            {CONFETTI_PIECES.map((piece, idx) => (
              <span
                key={idx}
                className="tf-confetti-piece"
                style={{
                  left: piece.left,
                  backgroundColor: piece.color,
                  animationDelay: piece.delay,
                }}
              />
            ))}
          </div>
        )}

        <h2
          id="tf-result-heading"
          className={
            roundResult.guessed
              ? 'tf-heading tf-heading--celebrate'
              : 'tf-heading tf-heading--gentle'
          }
        >
          {roundResult.guessed ? 'Juhu! Erraten!' : 'Knapp vorbei – nächstes Mal!'}
        </h2>

        <div className="tf-result-content">
          <div className="tf-result-card" style={cardStyle}>
            <img
              className="tf-result-card-img"
              src={resultCard.imagePath}
              alt={resultCard.word}
            />
            <div className="tf-result-card-info">
              <span className="tf-pill">
                <span
                  className="tf-dot"
                  style={{ backgroundColor: colorMeta.hex }}
                  aria-hidden="true"
                />
                <span>{colorMeta.name}-Feld</span>
              </span>
              <h3 className="tf-word">{resultCard.word}</h3>
              <button
                type="button"
                className="tf-btn tf-btn--blue tf-btn--round"
                onClick={onSpeakWord}
                aria-label={`${resultCard.word} vorlesen`}
                title="Wort vorlesen"
              >
                <SpeakerIcon />
              </button>
            </div>
          </div>

          <div className="tf-result-moves">
            {roundResult.guessed && movedTokens.length > 0 ? (
              movedTokens.map((token) => {
                const meta = ELEPHANT_COLOR_META[token.color];
                const prevPos = roundResult.previousPositions[token.id] ?? token.position;
                const newPos = roundResult.newPositions[token.id] ?? token.position;
                const delta = Math.max(0, newPos - prevPos);

                const rowStyle = {
                  '--player-bg': meta.lightHex,
                  '--player-border': meta.hex,
                  '--card-accent': colorMeta.hex,
                } as CSSProperties;

                let roleHint: string;
                if (mode === 'cooperative') {
                  roleHint = guesserName
                    ? `${actorName} & ${guesserName} ziehen gemeinsam!`
                    : `${actorName} zieht vor!`;
                } else if (delta === 0) {
                  roleHint = 'Ist schon beim Elefanten-See!';
                } else {
                  roleHint = `Springt zum nächsten ${colorMeta.name}-Feld (oder zum See!)`;
                }

                return (
                  <div key={token.id} className="tf-move-row" style={rowStyle}>
                    <MiniElephantIcon
                      hex={meta.hex}
                      darkHex={meta.darkHex}
                      earHex={meta.earHex}
                    />
                    <div className="tf-move-text">
                      <span className="tf-move-name">{token.label}</span>
                      <span className="tf-move-detail">{roleHint}</span>
                    </div>
                    <span className="tf-move-badge">
                      {delta > 0 ? `+${delta} ${delta === 1 ? 'Feld' : 'Felder'}` : 'Am See!'}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="tf-result-empty">
                {roundResult.guessed
                  ? 'Toll geraten! Weiter geht es auf dem Spielbrett.'
                  : 'Kein Problem! Beim nächsten Zug klappt es bestimmt.'}
              </div>
            )}
          </div>
        </div>

        <button type="button" className="tf-btn tf-btn--green tf-btn--giant" onClick={onContinue}>
          <span>Weiter zum Spielbrett</span>
          <ArrowRightIcon />
        </button>
      </div>
    </div>
  );
}
