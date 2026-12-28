import { FigureAvatar } from './GameFigures';

export type SelectedGame =
  | 'launcher'
  | 'activity'
  | 'trivia'
  | 'weristes'
  | 'battleship'
  | 'wordblitz'
  | 'checkers'
  | 'mill'
  | 'quizduell'
  | 'millionaire'
  | 'gefragt'
  | 'deal'
  | 'schlagdenstar';

export interface GameLauncherProps {
  onSelectGame: (
    game:
      | 'activity'
      | 'trivia'
      | 'weristes'
      | 'battleship'
      | 'wordblitz'
      | 'checkers'
      | 'mill'
      | 'quizduell'
      | 'millionaire'
      | 'gefragt'
      | 'deal'
      | 'schlagdenstar',
  ) => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function GameLauncher({ onSelectGame, darkMode = false, onToggleDarkMode }: GameLauncherProps) {
  return (
    <div className="ea-launcher">
      <div className="ea-launcher-card">
        {onToggleDarkMode && (
          <div className="ea-launcher-topbar">
            <button
              type="button"
              className="ea-header-btn ea-theme-toggle"
              aria-pressed={darkMode}
              onClick={onToggleDarkMode}
            >
              {darkMode ? '☀️ Hellmodus' : '🌙 Dunkelmodus'}
            </button>
          </div>
        )}
        <header className="ea-launcher-hero">
          <div className="ea-launcher-avatars" aria-hidden="true">
            <FigureAvatar figure="unicorn" color="pink" size={62} />
            <FigureAvatar figure="dino-trex" color="mint" size={62} />
            <FigureAvatar figure="karls-karlchen" color="coral" size={62} />
            <FigureAvatar figure="kpop-rumi" color="purple" size={62} />
          </div>
          <h1 className="ea-launcher-title">Fantasie-Spielewelt</h1>
          <p className="ea-launcher-sub">
            Wählt euer Lieblingsspiel für bis zu 10 Spieler – direkt hier auf dem Tablet!
          </p>
        </header>

        <div className="ea-launcher-grid">
          <button
            type="button"
            className="ea-game-tile ea-game-tile--activity"
            onClick={() => onSelectGame('activity')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge">Klassiker</span>
              <span className="ea-game-tile-figs" aria-hidden="true">
                <FigureAvatar figure="elephant" color="blue" size={44} />
                <FigureAvatar figure="pikachu" color="sun" size={44} />
              </span>
            </div>
            <h2 className="ea-game-tile-name">Fantasie-Activity</h2>
            <p className="ea-game-tile-desc">
              Darstellen, Erklären &amp; Zeichnen mit 144 Bildkarten, 6 Spielbrettern und 48 Figuren.
            </p>
            <div className="ea-game-tile-tags">
              <span>2–10 Spieler</span>
              <span>4 Spielmodi</span>
              <span>Ab 4 Jahren</span>
            </div>
            <span className="ea-game-tile-cta">Jetzt spielen →</span>
          </button>

          <button
            type="button"
            className="ea-game-tile ea-game-tile--trivia"
            onClick={() => onSelectGame('trivia')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge ea-game-tile-badge--new">Neu!</span>
              <span className="ea-game-tile-figs" aria-hidden="true">
                <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
                  <circle cx="24" cy="24" r="22" fill="#FFFDF7" stroke="#2C2A3A" strokeWidth="2.5" />
                  <path d="M24 24 L24 4 A20 20 0 0 1 41.3 14 Z" fill="#58B970" />
                  <path d="M24 24 L41.3 14 A20 20 0 0 1 41.3 34 Z" fill="#4EA3E3" />
                  <path d="M24 24 L41.3 34 A20 20 0 0 1 24 44 Z" fill="#F5BD33" />
                  <path d="M24 24 L24 44 A20 20 0 0 1 6.7 34 Z" fill="#9C62C9" />
                  <path d="M24 24 L6.7 34 A20 20 0 0 1 6.7 14 Z" fill="#EB68A0" />
                  <path d="M24 24 L6.7 14 A20 20 0 0 1 24 4 Z" fill="#EE5D5B" />
                  <circle cx="24" cy="24" r="5" fill="#FFFDF7" stroke="#2C2A3A" strokeWidth="2" />
                </svg>
              </span>
            </div>
            <h2 className="ea-game-tile-name">Fantasie-Trivial Pursuit</h2>
            <p className="ea-game-tile-desc">
              Drehe am Wissensrad und sammle alle 6 bunten Tortenstücke – mit Fragen genau für dein Alter!
            </p>
            <div className="ea-game-tile-tags">
              <span>Bis 4, 6, 10, 14 J. &amp; Erw.</span>
              <span>150 Fragen</span>
              <span>Vorlese-Hilfe</span>
            </div>
            <span className="ea-game-tile-cta">Quiz starten →</span>
          </button>

          <button
            type="button"
            className="ea-game-tile ea-game-tile--weristes"
            onClick={() => onSelectGame('weristes')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge ea-game-tile-badge--wer">2 Geräte</span>
              <span className="ea-game-tile-figs" aria-hidden="true">
                <FigureAvatar figure="karls-poggy" color="mint" size={44} />
                <FigureAvatar figure="racer-flame" color="coral" size={44} />
              </span>
            </div>
            <h2 className="ea-game-tile-name">Wer ist es?</h2>
            <p className="ea-game-tile-desc">
              Verbindet 2 Geräte mit demselben Raumcode (lokal oder online) und erratet die geheime Figur!
            </p>
            <div className="ea-game-tile-tags">
              <span>Raumcode</span>
              <span>Lokal &amp; Entfernt</span>
              <span>24 Figuren</span>
            </div>
            <span className="ea-game-tile-cta">Verbinden &amp; raten →</span>
          </button>

          <button
            type="button"
            className="ea-game-tile ea-game-tile--battleship"
            onClick={() => onSelectGame('battleship')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge ea-game-tile-badge--ship">2 Spieler</span>
              <span style={{ fontSize: '2.1rem' }} aria-hidden="true">🏴‍☠️🚢</span>
            </div>
            <h2 className="ea-game-tile-name">Schiffe versenken</h2>
            <p className="ea-game-tile-desc">
              Versteckt eure 5 Schiffe im 8×8-Meer und versenkt die Flotte – lokal oder mit Raumcode!
            </p>
            <div className="ea-game-tile-tags">
              <span>Raumcode</span>
              <span>Lokal &amp; Entfernt</span>
              <span>5 Schiffe</span>
            </div>
            <span className="ea-game-tile-cta">Anker lichten →</span>
          </button>

          <button
            type="button"
            className="ea-game-tile ea-game-tile--wordblitz"
            onClick={() => onSelectGame('wordblitz')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge ea-game-tile-badge--wb">2 Spieler</span>
              <span style={{ fontSize: '2.1rem' }} aria-hidden="true">🔤⚡</span>
            </div>
            <h2 className="ea-game-tile-name">Wortblitz / Scrabble GO</h2>
            <p className="ea-game-tile-desc">
              3 Runden im 4×4-Buchstabenfeld: Finde lange Wörter mit Bonusfeldern schneller als dein Gegner!
            </p>
            <div className="ea-game-tile-tags">
              <span>Raumcode</span>
              <span>DL · TL · DW</span>
              <span>3 × 60s</span>
            </div>
            <span className="ea-game-tile-cta">Wörter finden →</span>
          </button>

          <button
            type="button"
            className="ea-game-tile ea-game-tile--checkers"
            onClick={() => onSelectGame('checkers')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge ea-game-tile-badge--chk">2 Spieler</span>
              <span style={{ fontSize: '2.1rem' }} aria-hidden="true">🔴👑</span>
            </div>
            <h2 className="ea-game-tile-name">Dame</h2>
            <p className="ea-game-tile-desc">
              Klassisches 8×8-Brettspiel mit Schlagzwang, Mehrfachsprüngen und fliegender Dame!
            </p>
            <div className="ea-game-tile-tags">
              <span>Raumcode</span>
              <span>Schlagzwang</span>
              <span>Klassiker</span>
            </div>
            <span className="ea-game-tile-cta">Partie starten →</span>
          </button>

          <button
            type="button"
            className="ea-game-tile ea-game-tile--mill"
            onClick={() => onSelectGame('mill')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge ea-game-tile-badge--mill">2 Spieler</span>
              <span style={{ fontSize: '2.1rem' }} aria-hidden="true">⚪⚫</span>
            </div>
            <h2 className="ea-game-tile-name">Mühle</h2>
            <p className="ea-game-tile-desc">
              9 Steine pro Spieler: Setzen, Mühlen schließen, Steine schlagen – und ab 3 Steinen springen!
            </p>
            <div className="ea-game-tile-tags">
              <span>Raumcode</span>
              <span>24 Felder</span>
              <span>Klassiker</span>
            </div>
            <span className="ea-game-tile-cta">Steine setzen →</span>
          </button>

          <button
            type="button"
            className="ea-game-tile ea-game-tile--quizduell"
            onClick={() => onSelectGame('quizduell')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge ea-game-tile-badge--qd">2 Spieler</span>
              <span style={{ fontSize: '2.1rem' }} aria-hidden="true">🧠⚔️</span>
            </div>
            <h2 className="ea-game-tile-name">Quizduell</h2>
            <p className="ea-game-tile-desc">
              6 Runden × 3 Fragen im direkten Duell – wählt abwechselnd die Kategorie und sammelt Punkte!
            </p>
            <div className="ea-game-tile-tags">
              <span>Raumcode</span>
              <span>6 Runden</span>
              <span>Vorlese-Hilfe</span>
            </div>
            <span className="ea-game-tile-cta">Duell starten →</span>
          </button>

          <button
            type="button"
            className="ea-game-tile ea-game-tile--millionaire"
            onClick={() => onSelectGame('millionaire')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge ea-game-tile-badge--wwm">Koop · 2 Spieler</span>
              <span style={{ fontSize: '2.1rem' }} aria-hidden="true">💎🏆</span>
            </div>
            <h2 className="ea-game-tile-name">Wer wird Millionär</h2>
            <p className="ea-game-tile-desc">
              Gemeinsam um 1.000.000 €! Schlagt Antworten vor, nutzt 4 geteilte Joker und loggt
              zusammen ein!
            </p>
            <div className="ea-game-tile-tags">
              <span>Raumcode</span>
              <span>Koop-Voting</span>
              <span>4 Joker</span>
            </div>
            <span className="ea-game-tile-cta">Million knacken →</span>
          </button>

          <button
            type="button"
            className="ea-game-tile ea-game-tile--gefragt"
            onClick={() => onSelectGame('gefragt')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge ea-game-tile-badge--gg">Duell &amp; Koop</span>
              <span style={{ fontSize: '2.1rem' }} aria-hidden="true">🕵️🏃</span>
            </div>
            <h2 className="ea-game-tile-name">Gefragt – Gejagt</h2>
            <p className="ea-game-tile-desc">
              Schnellraterunde, 3 Angebote, Verfolgungsjagd auf 7 Stufen und Finale mit Rücksetzer –
              Duell oder Koop gegen den KI-Jäger!
            </p>
            <div className="ea-game-tile-tags">
              <span>Raumcode</span>
              <span>7 Stufen</span>
              <span>Rücksetzer</span>
            </div>
            <span className="ea-game-tile-cta">Jagd starten →</span>
          </button>

          <button
            type="button"
            className="ea-game-tile ea-game-tile--deal"
            onClick={() => onSelectGame('deal')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge ea-game-tile-badge--dnd">Koop · 2 Spieler</span>
              <span style={{ fontSize: '2.1rem' }} aria-hidden="true">💼💰</span>
            </div>
            <h2 className="ea-game-tile-name">Deal or No Deal</h2>
            <p className="ea-game-tile-desc">
              16 Geldkoffer bis 250.000 €! Öffnet abwechselnd Koffer und stimmt gemeinsam über jedes
              Bankangebot ab!
            </p>
            <div className="ea-game-tile-tags">
              <span>Raumcode</span>
              <span>16 Koffer</span>
              <span>Koop-Voting</span>
            </div>
            <span className="ea-game-tile-cta">Koffer wählen →</span>
          </button>

          <button
            type="button"
            className="ea-game-tile ea-game-tile--sds"
            onClick={() => onSelectGame('schlagdenstar')}
          >
            <div className="ea-game-tile-top">
              <span className="ea-game-tile-badge ea-game-tile-badge--sds">TV-Show · 2 Spieler</span>
              <span style={{ fontSize: '2.1rem' }} aria-hidden="true">🏆⚡</span>
            </div>
            <h2 className="ea-game-tile-name">Schlag den Star</h2>
            <p className="ea-game-tile-desc">
              Steigende Punkte (1, 2, 3, …) in 9 Minispielen: Wimmelbild, Wissen, Geschick, Reaktion,
              Gedächtnis, Schätzen, Mathe &amp; mehr!
            </p>
            <div className="ea-game-tile-tags">
              <span>Raumcode</span>
              <span>9 Minispiele</span>
              <span>Wimmelbild &amp; mehr</span>
            </div>
            <span className="ea-game-tile-cta">Show starten →</span>
          </button>
        </div>
      </div>
    </div>
  );
}
