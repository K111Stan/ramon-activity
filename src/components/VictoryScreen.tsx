import type { CSSProperties } from 'react';
import { BOARD_THEME_MAP } from '../data/boards';
import { ELEPHANT_COLOR_META } from '../data/cards';
import { FIGURE_META_MAP } from '../data/figures';
import type { BoardTheme, ElephantToken, GameMode, Player } from '../types/game';
import { FigureAvatar } from './GameFigures';

export interface VictoryScreenProps {
  mode: GameMode;
  boardTheme?: BoardTheme;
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
  boardTheme = 'meadow',
  winnerTokens,
  players,
  roundsPlayed,
  cardsGuessed,
  onPlayAgain,
  onBackToSetup,
}: VictoryScreenProps) {
  const theme = BOARD_THEME_MAP[boardTheme];
  const isTie = winnerTokens.length > 1 && mode !== 'cooperative';

  let headline = 'Hurra! Ziel erreicht!';
  let subtitle = `Alle Spielfiguren feiern fröhlich ${theme.goalAt}!`;

  if (mode === 'cooperative') {
    headline = 'Gemeinsam gewonnen!';
    const winnerFigureName = winnerTokens[0]
      ? FIGURE_META_MAP[winnerTokens[0].figure].name
      : 'Figur';
    const allNames = players.map((p) => p.name).join(', ');
    subtitle = allNames
      ? `${allNames} haben eure Figur (${winnerFigureName}) gemeinsam bis ${theme.goalTo.replace(/^bis /, '')} gebracht!`
      : `Eure Figur (${winnerFigureName}) hat ${theme.goalAccusative} erreicht!`;
  } else if (isTie) {
    const names = winnerTokens.map((t) => t.label).join(' & ');
    headline = `Unentschieden: ${names}!`;
    subtitle = `Gleichzeitig ${theme.goalAt} angekommen — wie toll!`;
  } else if (winnerTokens.length === 1) {
    const winner = winnerTokens[0];
    const winnerFigureName = FIGURE_META_MAP[winner.figure].name;
    const members = getMemberNames(winner, players);
    headline = `${winner.label} gewinnt!`;
    if (mode === 'teams' && members) {
      subtitle = `${members} haben mit ${winnerFigureName} ${theme.goalAccusative} zuerst erreicht!`;
    } else {
      subtitle = `${winnerFigureName} hat ${theme.goalAccusative} erreicht!`;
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
            alt={`Die Spielfiguren feiern gemeinsam ${theme.goalAt}`}
            className="ea-victory-image"
          />
        </div>

        <div className="ea-victory-winners">
          <span className="ea-victory-badge">{`Angekommen ${theme.goalAt}!`}</span>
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
                  <FigureAvatar figure={token.figure} color={token.color} size={46} />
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
