import Peer, { type DataConnection } from 'peerjs';

export type RoomSyncStatus = 'disconnected' | 'connecting' | 'waiting' | 'connected' | 'error';
export type PartnerDisconnectReason = 'left' | 'lost';

export interface BaseRoomMessage {
  type: string;
  senderId: string;
}

type P2PState = 'connecting' | 'open' | 'failed';

export interface RoomTransport<T extends BaseRoomMessage> {
  senderId: string;
  send: (msg: T) => void;
  triggerHello: () => void;
  close: () => void;
}

interface Envelope<T> {
  __mid: string;
  __ctrl?: 'BYE' | 'PING' | 'PONG';
  __sender?: string;
  d?: T;
}

/** Optional debug switch via URL, e.g. ?nobc=1 (disable same-device channel). */
function debugFlag(name: string): boolean {
  try {
    return new URLSearchParams(window.location.search).has(name);
  } catch {
    return false;
  }
}

/**
 * Connects two devices via a room topic using:
 * 1. BroadcastChannel (instant same-device / multiple tabs)
 * 2. PeerJS WebRTC DataChannel (signaling on HTTPS port 443, STUN/TURN for NAT)
 * Messages are de-duplicated by id. Sends heartbeat PING/PONG and BYE control
 * frames to detect disconnects and let the remaining peer become host for rejoin.
 */
export function createRoomTransport<T extends BaseRoomMessage>(
  topicSlug: string,
  senderPrefix: string,
  buildHello: (senderId: string) => T,
  onStatus: (status: RoomSyncStatus) => void,
  onMessage: (msg: T) => void,
  onPartnerDisconnect?: (reason: PartnerDisconnectReason) => void,
): RoomTransport<T> {
  const senderId = `${senderPrefix}-${Math.random().toString(36).slice(2, 10)}`;
  const safeTopic = topicSlug.replace(/[^a-zA-Z0-9_-]/g, '-');
  const peerHostId = `fsw-${safeTopic}-host`.replace(/[^a-zA-Z0-9-]/g, '-');

  let closed = false;
  let partnerSeen = false;
  let isHost = false;
  let lastPartnerActivityMs = 0;
  let lastStatus: RoomSyncStatus | null = null;
  let p2pState: P2PState = 'connecting';
  const seenMids = new Set<string>();
  const timers = new Set<number>();

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      if (!closed) fn();
    }, ms);
    timers.add(id);
  };

  const emitStatus = () => {
    if (closed) return;
    let status: RoomSyncStatus;
    if (partnerSeen) status = 'connected';
    else if (p2pState === 'open') status = 'waiting';
    else if (p2pState === 'failed') status = 'error';
    else status = 'connecting';
    if (status !== lastStatus) {
      lastStatus = status;
      onStatus(status);
    }
  };

  const setP2PState = (state: P2PState) => {
    if (closed || p2pState === state) return;
    p2pState = state;
    emitStatus();
    if (state === 'open') publish(buildHello(senderId));
  };

  // ---------- 1. BroadcastChannel ----------
  let bc: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined' && !debugFlag('nobc')) {
      bc = new BroadcastChannel(safeTopic);
      bc.onmessage = (ev) => handleEnvelope(ev.data);
    }
  } catch {
    bc = null;
  }

  // ---------- 2. PeerJS (WebRTC) ----------
  let peer: Peer | null = null;
  const peerConns = new Set<DataConnection>();

  const rawSend = (env: Envelope<T>) => {
    try {
      bc?.postMessage(env);
    } catch {
      // ignore
    }
    peerConns.forEach((conn) => {
      try {
        if (conn.open) conn.send(env);
      } catch {
        // ignore
      }
    });
  };

  const publishCtrl = (ctrl: 'BYE' | 'PING' | 'PONG') => {
    const env: Envelope<T> = {
      __mid: `${senderId}-c-${Math.random().toString(36).slice(2, 10)}`,
      __ctrl: ctrl,
      __sender: senderId,
    };
    seenMids.add(env.__mid);
    rawSend(env);
  };

  const destroyPeer = () => {
    peerConns.forEach((c) => {
      try {
        c.close();
      } catch {
        // ignore
      }
    });
    peerConns.clear();
    if (peer) {
      try {
        peer.destroy();
      } catch {
        // ignore
      }
      peer = null;
    }
    isHost = false;
  };

  const handlePartnerDrop = (reason: PartnerDisconnectReason) => {
    if (closed || !partnerSeen) return;
    partnerSeen = false;
    lastPartnerActivityMs = 0;
    onPartnerDisconnect?.(reason);
    emitStatus();
    if (!isHost) {
      // Claim host ID so the partner can seamlessly reconnect using the same room code
      destroyPeer();
      setP2PState('connecting');
      later(startPeer, 700);
    }
  };

  const handleEnvelope = (raw: unknown) => {
    if (closed || !raw || typeof raw !== 'object') return;
    const env = raw as Envelope<T>;
    if (!env.__mid) return;
    if (env.__sender === senderId || env.d?.senderId === senderId) return;
    if (seenMids.has(env.__mid)) return;
    seenMids.add(env.__mid);
    if (seenMids.size > 2000) seenMids.clear();

    if (env.__ctrl === 'BYE') {
      handlePartnerDrop('left');
      return;
    }

    lastPartnerActivityMs = Date.now();

    if (env.__ctrl === 'PING') {
      publishCtrl('PONG');
      return;
    }
    if (env.__ctrl === 'PONG') {
      return;
    }

    if (!env.d) return;
    const msg = env.d;
    const wasSeen = partnerSeen;
    partnerSeen = true;
    if (!wasSeen) {
      emitStatus();
      publish(buildHello(senderId));
    }
    onMessage(msg);
  };

  const setupConn = (conn: DataConnection, isGuest: boolean) => {
    conn.on('open', () => {
      peerConns.add(conn);
      setP2PState('open');
      publish(buildHello(senderId));
    });
    conn.on('data', (data) => {
      if (typeof data === 'string') {
        try {
          handleEnvelope(JSON.parse(data));
        } catch {
          // ignore
        }
      } else {
        handleEnvelope(data);
      }
    });
    const drop = () => {
      peerConns.delete(conn);
      if (closed) return;
      if (peerConns.size === 0 && partnerSeen) {
        handlePartnerDrop('lost');
      } else if (isGuest) {
        // Host vanished before/after partnerSeen -> try becoming host ourselves
        setP2PState('connecting');
        destroyPeer();
        later(startPeer, 1000);
      }
    };
    conn.on('close', drop);
    conn.on('error', drop);
  };

  const startGuest = () => {
    if (closed) return;
    isHost = false;
    const p = new Peer({ debug: 0 });
    peer = p;
    let connected = false;
    const watchdog = window.setTimeout(() => {
      timers.delete(watchdog);
      if (!connected && peer === p) {
        setP2PState('failed');
        destroyPeer();
        later(startPeer, 4000);
      }
    }, 15000);
    timers.add(watchdog);
    p.on('open', () => {
      if (closed || peer !== p) return;
      const conn = p.connect(peerHostId, { reliable: true, serialization: 'json' });
      conn.on('open', () => {
        connected = true;
        window.clearTimeout(watchdog);
        timers.delete(watchdog);
      });
      setupConn(conn, true);
    });
    p.on('error', (err) => {
      if (closed || peer !== p) return;
      window.clearTimeout(watchdog);
      timers.delete(watchdog);
      // 'peer-unavailable' = host left; retry (we may become host)
      setP2PState(err.type === 'peer-unavailable' ? 'connecting' : 'failed');
      destroyPeer();
      later(startPeer, err.type === 'peer-unavailable' ? 1500 : 5000);
    });
  };

  const startPeer = () => {
    if (closed) return;
    setP2PState(p2pState === 'failed' ? 'failed' : 'connecting');
    let p: Peer;
    try {
      p = new Peer(peerHostId, { debug: 0 });
    } catch {
      setP2PState('failed');
      return;
    }
    peer = p;
    p.on('open', () => {
      if (closed || peer !== p) return;
      isHost = true;
      // We are host: signaling works -> channel usable as soon as guest connects
      setP2PState('open');
    });
    p.on('connection', (conn) => {
      if (closed || peer !== p) return;
      setupConn(conn, false);
    });
    p.on('disconnected', () => {
      if (closed || peer !== p) return;
      try {
        p.reconnect();
      } catch {
        // ignore
      }
    });
    p.on('error', (err) => {
      if (closed || peer !== p) return;
      if (err.type === 'unavailable-id') {
        // Partner already hosts this room -> join as guest
        destroyPeer();
        startGuest();
        return;
      }
      if (err.type === 'peer-unavailable' || err.type === 'webrtc') return;
      setP2PState('failed');
      destroyPeer();
      later(startPeer, 5000);
    });
  };

  // ---------- publish game message to all channels ----------
  function publish(msg: T) {
    if (closed) return;
    const env: Envelope<T> = {
      __mid: `${senderId}-${Math.random().toString(36).slice(2, 10)}`,
      __sender: senderId,
      d: msg,
    };
    seenMids.add(env.__mid);
    rawSend(env);
  }

  // Heartbeat for detecting silent tab closes / dropped mobile connections
  const heartbeatId = window.setInterval(() => {
    if (closed || !partnerSeen) return;
    publishCtrl('PING');
    if (lastPartnerActivityMs > 0 && Date.now() - lastPartnerActivityMs > 9500) {
      handlePartnerDrop('lost');
    }
  }, 3000);

  // Send BYE immediately when tab is closed, reloaded, or navigated away
  const handlePageLeave = () => {
    if (!closed) {
      publishCtrl('BYE');
    }
  };
  window.addEventListener('pagehide', handlePageLeave);
  window.addEventListener('beforeunload', handlePageLeave);

  emitStatus();
  startPeer();
  // Same-device tabs: announce immediately
  publish(buildHello(senderId));

  return {
    senderId,
    send: (msg: T) => publish(msg),
    triggerHello: () => publish(buildHello(senderId)),
    close: () => {
      if (closed) return;
      publishCtrl('BYE');
      closed = true;
      window.clearInterval(heartbeatId);
      window.removeEventListener('pagehide', handlePageLeave);
      window.removeEventListener('beforeunload', handlePageLeave);
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      if (bc) {
        bc.close();
        bc = null;
      }
      destroyPeer();
    },
  };
}
