import { useEffect, useState } from 'react';
import type { GameMode, GamePhase } from '../types/game';

export interface HeaderBarProps {
  phase: GamePhase;
  mode: GameMode;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  onOpenMenu: () => void;
  onBackToLauncher?: () => void;
}

const MODE_BADGE_LABELS: Record<GameMode, string> = {
  teams: '2 Teams',
  individual: 'Jeder-gegen-Jeden',
  cooperative: 'Kooperativ',
  'one-vs-all': 'Einer gegen alle',
};

export function HeaderBar({
  phase,
  mode,
  soundEnabled,
  voiceEnabled,
  darkMode = false,
  onToggleDarkMode,
  onToggleSound,
  onToggleVoice,
  onOpenMenu,
  onBackToLauncher,
}: HeaderBarProps) {
  const [rulesOpen, setRulesOpen] = useState(false);
  const [confirmMenu, setConfirmMenu] = useState(false);

  const isPlaying = phase !== 'SETUP';

  useEffect(() => {
    if (!isPlaying) {
      setConfirmMenu(false);
    }
  }, [isPlaying]);

  useEffect(() => {
    if (!rulesOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setRulesOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rulesOpen]);

  const handleMenuClick = () => {
    if (!isPlaying) {
      onOpenMenu();
      return;
    }
    if (phase === 'VICTORY') {
      onOpenMenu();
      return;
    }
    setConfirmMenu((prev) => !prev);
  };

  const handleConfirmLeave = () => {
    setConfirmMenu(false);
    onOpenMenu();
  };

  return (
    <>
      <header className="ea-header">
        <div className="ea-header-brand">
          {onBackToLauncher && !isPlaying && (
            <button
              type="button"
              className="ea-header-btn"
              onClick={onBackToLauncher}
              aria-label="Zur Spiele-Auswahl"
            >
              ← Spiele
            </button>
          )}
          <div className="ea-header-emblem">
            <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r="18" fill="#9C62C9" />
              <path
                d="M20 7.5l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1-7.2-3.8-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.2z"
                fill="#F5BD33"
                stroke="#FFFDF7"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <circle cx="31" cy="9" r="2.2" fill="#FFFDF7" />
              <circle cx="8" cy="30" r="1.6" fill="#FFFDF7" />
            </svg>
          </div>
          <div className="ea-header-title-wrap">
            <span className="ea-header-title">Fantasie-Activity</span>
            {isPlaying && (
              <span className="ea-header-mode-badge" aria-label={`Spielmodus: ${MODE_BADGE_LABELS[mode]}`}>
                {MODE_BADGE_LABELS[mode]}
              </span>
            )}
          </div>
        </div>

        <nav className="ea-header-actions" aria-label="Steuerung">
          {onToggleDarkMode && (
            <button
              type="button"
              className={`ea-header-pill-btn ${darkMode ? 'is-on' : 'is-off'}`}
              onClick={onToggleDarkMode}
              aria-pressed={darkMode}
              aria-label={darkMode ? 'Hellmodus aktivieren' : 'Dunkelmodus aktivieren'}
              title={darkMode ? 'Hellmodus' : 'Dunkelmodus'}
            >
              <span aria-hidden="true">{darkMode ? '☀️' : '🌙'}</span>
              <span className="ea-header-btn-label">{darkMode ? 'Hell' : 'Dunkel'}</span>
            </button>
          )}
          <button
            type="button"
            className={`ea-header-pill-btn ${soundEnabled ? 'is-on' : 'is-off'}`}
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Ton ausschalten' : 'Ton einschalten'}
            title={soundEnabled ? 'Ton ist an' : 'Ton ist aus'}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M11 5L6 9H3a1 1 0 00-1 1v4a1 1 0 001 1h3l5 4V5z"
                fill="currentColor"
              />
              {soundEnabled ? (
                <path
                  d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M16 9l5 6m0-6l-5 6"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              )}
            </svg>
            <span className="ea-header-btn-label">{soundEnabled ? 'Ton' : 'Stumm'}</span>
          </button>

          <button
            type="button"
            className={`ea-header-pill-btn ${voiceEnabled ? 'is-on' : 'is-off'}`}
            onClick={onToggleVoice}
            aria-pressed={voiceEnabled}
            aria-label={voiceEnabled ? 'Vorlese-Stimme ausschalten' : 'Vorlese-Stimme einschalten'}
            title={voiceEnabled ? 'Vorlesen ist an' : 'Vorlesen ist aus'}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 5.5A2.5 2.5 0 016.5 3h11A2.5 2.5 0 0120 5.5v8a2.5 2.5 0 01-2.5 2.5H11l-4.5 4v-4H6.5A2.5 2.5 0 014 13.5v-8z"
                stroke="currentColor"
                strokeWidth="2.2"
                fill={voiceEnabled ? 'currentColor' : 'none'}
                fillOpacity={voiceEnabled ? '0.18' : '0'}
                strokeLinejoin="round"
              />
              {voiceEnabled ? (
                <path
                  d="M8.5 9.5h7M8.5 12.5h4.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M9 8l6 5m0-5l-6 5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              )}
            </svg>
            <span className="ea-header-btn-label">Vorlesen</span>
          </button>

          <button
            type="button"
            className="ea-header-pill-btn is-help"
            onClick={() => setRulesOpen(true)}
            aria-label="Spielregeln anzeigen"
            title="Spielregeln"
          >
            ?
          </button>

          {isPlaying && (
            <button
              type="button"
              className="ea-header-pill-btn is-menu"
              onClick={handleMenuClick}
              aria-expanded={confirmMenu}
              aria-label="Zurück zum Menü"
              title="Menü"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 11.5L12 4.5l8 7V19a1.5 1.5 0 01-1.5 1.5h-4v-5.5h-5v5.5h-4A1.5 1.5 0 014 19v-7.5z"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="ea-header-btn-label">Menü</span>
            </button>
          )}
        </nav>

        {confirmMenu && (
          <div className="ea-header-confirm" role="alertdialog" aria-label="Spiel beenden?">
            <span className="ea-header-confirm-text">Zum Menü wechseln?</span>
            <button
              type="button"
              className="ea-header-confirm-btn is-leave"
              onClick={handleConfirmLeave}
            >
              Ja
            </button>
            <button
              type="button"
              className="ea-header-confirm-btn is-stay"
              onClick={() => setConfirmMenu(false)}
            >
              Weiter
            </button>
          </div>
        )}
      </header>

      {rulesOpen && (
        <div
          className="ea-rules-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ea-rules-heading"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRulesOpen(false);
          }}
        >
          <div className="ea-rules-modal">
            <div className="ea-rules-header">
              <h2 id="ea-rules-heading" className="ea-rules-title">
                So wird gespielt
              </h2>
              <button
                type="button"
                className="ea-rules-close"
                onClick={() => setRulesOpen(false)}
                aria-label="Regeln schließen"
              >
                ×
              </button>
            </div>

            <ol className="ea-rules-steps">
              <li className="ea-rules-step">
                <span className="ea-rules-num">1</span>
                <div>
                  <strong>Alle schauen weg!</strong>
                  <span>
                    Wer dran ist, tippt auf <em>Karte ziehen!</em> Alle anderen machen kurz die Augen zu,
                    damit nur ein Kind das Bild und den Begriff sieht.
                  </span>
                </div>
              </li>
              <li className="ea-rules-step">
                <span className="ea-rules-num">2</span>
                <div>
                  <strong>Zeigen, Erklären oder Malen</strong>
                  <span>
                    Jetzt darf das Kind wählen: <em>Pantomime</em> (vormachen ohne sprechen),{' '}
                    <em>Erklären</em> (beschreiben ohne das Wort zu sagen) oder <em>Malen</em> auf dem
                    Tablet!
                  </span>
                </div>
              </li>
              <li className="ea-rules-step">
                <span className="ea-rules-num">3</span>
                <div>
                  <strong>Raten und vorrücken</strong>
                  <span>
                    Wird der Begriff erraten, stampft der Elefant vor zum nächsten freien Farbfeld in der
                    Kartenfarbe!
                  </span>
                  <div className="ea-rules-swatches" aria-hidden="true">
                    <span className="ea-rules-swatch">
                      <span className="ea-rules-swatch-dot" style={{ background: '#EE5D5B' }} />
                      Rot
                    </span>
                    <span className="ea-rules-swatch">
                      <span className="ea-rules-swatch-dot" style={{ background: '#F7C948' }} />
                      Gelb
                    </span>
                    <span className="ea-rules-swatch">
                      <span className="ea-rules-swatch-dot" style={{ background: '#58B970' }} />
                      Grün
                    </span>
                    <span className="ea-rules-swatch">
                      <span className="ea-rules-swatch-dot" style={{ background: '#4EA3E3' }} />
                      Blau
                    </span>
                  </div>
                </div>
              </li>
              <li className="ea-rules-step">
                <span className="ea-rules-num">4</span>
                <div>
                  <strong>Ziel: ans Ende vom Spielbrett!</strong>
                  <span>
                    Wer zuerst das Ziel erreicht (Badesee, Märchenschloss, Eispalast, Korallenriff, Zuckerhaus oder Poké-Arena), hat gewonnen!
                  </span>
                </div>
              </li>
            </ol>

            <div className="ea-rules-modes">
              <h3>Die 4 Spielmodi</h3>
              <p>
                <strong>2 Teams:</strong> Das klassische Activity-Spiel mit zwei Spielfiguren. Immer abwechselnd
                spielt ein Kind aus Team 1 und eins aus Team 2.
              </p>
              <p>
                <strong>Jeder-gegen-Jeden:</strong> Bis zu 4 Kinder haben ihre eigene Spielfigur. Wird erraten,
                ziehen Erklärer und Rater ein Stück vor!
              </p>
              <p>
                <strong>Kooperativ:</strong> Alle helfen zusammen und bringen eine gemeinsame Spielfigur
                bis ins Ziel.
              </p>
              <p>
                <strong>Einer gegen alle:</strong> Ein Spieler macht nacheinander alle Aktivitäten vor,
                alle anderen raten nur. Wird erraten, rücken Erklärer und Rater vor!
              </p>
            </div>

            <div className="ea-rules-footer">
              <button
                type="button"
                className="ea-btn ea-btn-mint ea-btn-lg"
                onClick={() => setRulesOpen(false)}
              >
                Verstanden!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
