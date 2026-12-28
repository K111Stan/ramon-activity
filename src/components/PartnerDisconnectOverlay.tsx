import type { PartnerDisconnectReason } from '../utils/roomTransport';

export interface PartnerDisconnectOverlayProps {
  partnerName: string;
  roomCode: string;
  reason: PartnerDisconnectReason;
  onBackToLobby: () => void;
  onExitGame: () => void;
}

export function PartnerDisconnectOverlay({
  partnerName,
  roomCode,
  reason,
  onBackToLobby,
  onExitGame,
}: PartnerDisconnectOverlayProps) {
  const title =
    reason === 'left'
      ? `👋 ${partnerName} hat das Spiel verlassen`
      : `📡 Verbindung zu ${partnerName} unterbrochen`;

  return (
    <div className="ea-disconnect-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="ea-disconnect-card">
        <h2 className="ea-disconnect-title">{title}</h2>
        <div className="ea-disconnect-code-box">
          <span className="ea-disconnect-code-label">Raumcode zum Wiederbeitreten</span>
          <strong className="ea-disconnect-code-value">{roomCode}</strong>
        </div>
        <p className="ea-disconnect-hint">
          ⏳ Warte auf erneuten Beitritt – das Spiel geht automatisch weiter!
        </p>
        <div className="ea-disconnect-actions">
          <button type="button" className="ea-btn ea-btn-mint" onClick={onBackToLobby}>
            Zur Lobby
          </button>
          <button type="button" className="ea-btn ea-btn-primary" onClick={onExitGame}>
            Spiel beenden
          </button>
        </div>
      </div>
    </div>
  );
}
