import { useEffect, useState } from 'react';
import { TRANSPORT_DIAG_EVENT, type LayerState, type TransportDiagDetail } from '../utils/roomTransport';

const ICON: Record<LayerState, string> = { open: '✅', connecting: '⏳', failed: '❌' };

/** Small line showing which network channels work on this device (helps find connection problems). */
export function TransportDiagLine() {
  const [layers, setLayers] = useState<Record<string, LayerState>>({});

  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<TransportDiagDetail>).detail;
      if (detail?.layers) setLayers(detail.layers);
    };
    window.addEventListener(TRANSPORT_DIAG_EVENT, handler);
    return () => window.removeEventListener(TRANSPORT_DIAG_EVENT, handler);
  }, []);

  const entries = Object.entries(layers);
  if (entries.length === 0) return null;
  return (
    <p className="ea-transport-diag" style={{ fontSize: '0.8rem', opacity: 0.75, margin: '0.4rem 0 0' }}>
      Verbindungswege: {entries.map(([k, s]) => `${k} ${ICON[s]}`).join(' · ')}
    </p>
  );
}
