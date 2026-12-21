import type { CSSProperties } from 'react';
import { ELEPHANT_COLOR_META } from '../data/cards';
import type { ElephantToken, GameMode, Player } from '../types/game';
import { MiniElephant } from './GameBoard';

export interface VictoryScreenProps {
  mode: GameMode;
  winnerTokens: ElephantToken[];
  players: Player[];
  roundsPlayed: number;
  cardsGuessed: number;
  onPlayAgain: () => void;
  onBackToSetup: () => void;
}

const CONFETTI_COLORS = ['#EE5D5B', '#F7C948', '#58B970', '#4EA3E3', '#F06A68', '#47B881'];

const CONFETTI_PIECES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 3.6 + 1.5) % 98}%`,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  delay: `${(i % 9) * 0.42}s`,
  duration: `${3.8 + (i % 5) * 0.65}s`,
  drift: `${i % 2 === 0 ? 1 : -1}${18 + (i % 4) * 16}px`,
  isCircle: i % 3 === 0,
}));

function getMemberNames(token: ElephantToken, players: Player[]): string {
  const names = token.memberIds
    .map((id) => players.find((p) => p.id === id)?.name)
    .filter((name): name is string => Boolean(name));
  return names.join(' & ');
}

export function VictoryScreen({
  mode,
  winnerTokens,
  players,
  roundsPlayed,
  cardsGuessed,
  onPlayAgain,
  onBackToSetup,
}: VictoryScreenProps) {
  const isTie = winnerTokens.length > 1 && mode !== 'cooperative';

  let headline = 'Hurra! Ziel erreicht!';
  let subtitle = 'Alle Elefanten planschen fröhlich im Badesee!';

  if (mode === 'cooperative') {
    headline = 'Hurra! Alle haben gewonnen!';
    const allNames = players.map((p) => p.name).join(', ');
    subtitle = allNames
      ? `${allNames} haben ihren Elefanten gemeinsam zum Badesee gebracht!`
      : 'Gemeinsam habt ihr den Badesee erreicht!';
  } else if (isTie) {
    const names = winnerTokens.map((t) => t.label).join(' & ');
    headline = `Unentschieden: ${names}!`;
    subtitle = 'Gleichzeitig in den Badesee geplatscht — wie toll!';
  } else if (winnerTokens.length === 1) {
    const winner = winnerTokens[0];
    const members = getMemberNames(winner, players);
    headline = `Hurra! ${winner.label} hat gewonnen!`;
    if (mode === 'teams' && members) {
      subtitle = `${members} haben den Badesee zuerst erreicht!`;
    } else {
      subtitle = 'Ab ins kühle Wasser zum Feiern!';
    }
  }

  return (
    <div className="ea-victory">
      <div className="ea-confetti-layer" aria-hidden="true">
        {CONFETTI_PIECES.map((piece) => {
          const style: CSSProperties = {
            left: piece.left,
            backgroundColor: piece.color,
            ['--confetti-delay' as string]: piece.delay,
            ['--confetti-dur' as string]: piece.duration,
            ['--confetti-drift' as string]: piece.drift,
          };
          return (
            <span
              key={piece.id}
              className={`ea-confetti-piece${piece.isCircle ? ' is-circle' : ''}`}
              style={style}
            />
          );
        })}
      </div>

      <section className="ea-victory-card" aria-label="Siegerfeier">
        <div className="ea-victory-image-frame">
          <img
            src="./ui/lake-celebration.svg"
            alt="Die Elefanten feiern gemeinsam am Badesee"
            className="ea-victory-image"
          />
        </div>

        <div className="ea-victory-winners">
          <span className="ea-victory-badge">Angekommen am Badesee!</span>
          <h1 className="ea-victory-title">{headline}</h1>
          <p className="ea-victory-subtitle">{subtitle}</p>
        </div>

        {winnerTokens.length > 0 && (
          <div className="ea-victory-elephants">
            {winnerTokens.map((token) => {
              const palette = ELEPHANT_COLOR_META[token.color];
              return (
                <div
                  key={token.id}
                  className="ea-victory-elephant-pill"
                  style={{
                    backgroundColor: palette.lightHex,
                    borderColor: palette.hex,
                  }}
                >
                  <MiniElephant color={token.color} size={42} />
                  <span>{token.label}</span>
                </div>
              );
            })}
          </div>
        )}

        <div className="ea-victory-stats">
          <div className="ea-stat-badge">
            <span className="ea-stat-value">{roundsPlayed}</span>
            <span className="ea-stat-label">{roundsPlayed === 1 ? 'Runde' : 'Runden'}</span>
          </div>
          <div className="ea-stat-badge is-blue">
            <span className="ea-stat-value">{cardsGuessed}</span>
            <span className="ea-stat-label">Erraten</span>
          </div>
        </div>

        <div className="ea-victory-actions">
          <button
            type="button"
            className="ea-btn ea-btn-primary ea-btn-lg"
            onClick={onPlayAgain}
          >
            Nochmal spielen!
          </button>
          <button
            type="button"
            className="ea-btn ea-btn-secondary ea-btn-lg"
            onClick={onBackToSetup}
          >
            Einstellungen
          </button>
        </div>
      </section>
    </div>
  );
}
