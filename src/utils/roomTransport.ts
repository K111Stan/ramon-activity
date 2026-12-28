import mqtt, { type MqttClient } from 'mqtt';
import Peer, { type DataConnection } from 'peerjs';

export type RoomSyncStatus = 'disconnected' | 'connecting' | 'waiting' | 'connected' | 'error';

export interface BaseRoomMessage {
  type: string;
  senderId: string;
}

export type LayerState = 'connecting' | 'open' | 'failed';

/** Global diagnostics event: lobby UI shows which channels work on this device. */
export const TRANSPORT_DIAG_EVENT = 'room-transport-diag';
export interface TransportDiagDetail {
  layers: Record<string, LayerState>;
}

const MQTT_BROKERS: Array<{ key: string; url: string }> = [
  { key: 'Server A', url: 'wss://broker.hivemq.com:8884/mqtt' },
  { key: 'Server B', url: 'wss://broker.emqx.io:8084/mqtt' },
];

export interface RoomTransport<T extends BaseRoomMessage> {
  senderId: string;
  send: (msg: T) => void;
  triggerHello: () => void;
  close: () => void;
}

interface Envelope<T> {
  __mid: string;
  d: T;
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
 * Connects two devices via a room topic. All network channels run IN PARALLEL,
 * messages are de-duplicated by id – one working channel is enough:
 * 1. BroadcastChannel (same device / multiple tabs)
 * 2. PeerJS WebRTC DataChannel (signaling on HTTPS port 443, STUN/TURN for NAT)
 * 3. MQTT over WSS on two independent public brokers
 */
export function createRoomTransport<T extends BaseRoomMessage>(
  topicSlug: string,
  senderPrefix: string,
  buildHello: (senderId: string) => T,
  onStatus: (status: RoomSyncStatus) => void,
  onMessage: (msg: T) => void,
): RoomTransport<T> {
  const senderId = `${senderPrefix}-${Math.random().toString(36).slice(2, 10)}`;
  const safeTopic = topicSlug.replace(/[^a-zA-Z0-9_-]/g, '-');
  const mqttTopic = `fantasie-spielewelt/${safeTopic}`;
  const peerHostId = `fsw-${safeTopic}-host`.replace(/[^a-zA-Z0-9-]/g, '-');

  let closed = false;
  let partnerSeen = false;
  let lastStatus: RoomSyncStatus | null = null;
  const layers: Record<string, LayerState> = {};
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
    const states = Object.values(layers);
    let status: RoomSyncStatus;
    if (partnerSeen) status = 'connected';
    else if (states.includes('open')) status = 'waiting';
    else if (states.length > 0 && states.every((s) => s === 'failed')) status = 'error';
    else status = 'connecting';
    if (status !== lastStatus) {
      lastStatus = status;
      onStatus(status);
    }
    try {
      window.dispatchEvent(
        new CustomEvent<TransportDiagDetail>(TRANSPORT_DIAG_EVENT, { detail: { layers: { ...layers } } }),
      );
    } catch {
      // ignore
    }
  };

  const setLayer = (key: string, state: LayerState) => {
    if (closed || layers[key] === state) return;
    layers[key] = state;
    emitStatus();
    // Announce ourselves whenever a new channel becomes usable
    if (state === 'open') publish(buildHello(senderId));
  };

  const handleEnvelope = (raw: unknown) => {
    if (closed || !raw || typeof raw !== 'object') return;
    const env = raw as Envelope<T>;
    if (!env.__mid || !env.d) return;
    if (seenMids.has(env.__mid)) return;
    seenMids.add(env.__mid);
    if (seenMids.size > 2000) seenMids.clear();
    const msg = env.d;
    if (msg.senderId === senderId) return;
    const wasSeen = partnerSeen;
    partnerSeen = true;
    if (!wasSeen) {
      emitStatus();
      publish(buildHello(senderId));
    }
    onMessage(msg);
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

  const setupConn = (conn: DataConnection, isGuest: boolean) => {
    conn.on('open', () => {
      peerConns.add(conn);
      setLayer('P2P', 'open');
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
      if (isGuest && !closed) {
        // Host vanished -> start over (maybe become host ourselves)
        setLayer('P2P', 'connecting');
        destroyPeer();
        later(startPeer, 1500);
      }
    };
    conn.on('close', drop);
    conn.on('error', drop);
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
  };

  const startGuest = () => {
    if (closed) return;
    const p = new Peer({ debug: 0 });
    peer = p;
    let connected = false;
    const watchdog = window.setTimeout(() => {
      timers.delete(watchdog);
      if (!connected && peer === p) {
        setLayer('P2P', 'failed');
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
      setLayer('P2P', err.type === 'peer-unavailable' ? 'connecting' : 'failed');
      destroyPeer();
      later(startPeer, err.type === 'peer-unavailable' ? 1500 : 5000);
    });
  };

  const startPeer = () => {
    if (closed || debugFlag('nopeer')) return;
    setLayer('P2P', layers.P2P === 'failed' ? 'failed' : 'connecting');
    let p: Peer;
    try {
      p = new Peer(peerHostId, { debug: 0 });
    } catch {
      setLayer('P2P', 'failed');
      return;
    }
    peer = p;
    p.on('open', () => {
      if (closed || peer !== p) return;
      // We are host: signaling works -> channel usable as soon as guest connects
      setLayer('P2P', 'open');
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
      setLayer('P2P', 'failed');
      destroyPeer();
      later(startPeer, 5000);
    });
  };

  // ---------- 3. MQTT (two brokers in parallel) ----------
  const mqttClients: MqttClient[] = [];

  const startMqtt = (key: string, url: string) => {
    if (closed || debugFlag('nomqtt')) return;
    layers[key] = 'connecting';
    let c: MqttClient;
    try {
      c = mqtt.connect(url, {
        clientId: `${senderId}-${Math.random().toString(36).slice(2, 7)}`,
        clean: true,
        connectTimeout: 8000,
        reconnectPeriod: 4000,
      });
    } catch {
      setLayer(key, 'failed');
      return;
    }
    mqttClients.push(c);
    const watchdog = window.setTimeout(() => {
      timers.delete(watchdog);
      if (!c.connected) setLayer(key, 'failed');
    }, 9000);
    timers.add(watchdog);
    c.on('connect', () => {
      window.clearTimeout(watchdog);
      timers.delete(watchdog);
      c.subscribe(mqttTopic, { qos: 0 }, (err) => {
        setLayer(key, err ? 'failed' : 'open');
      });
    });
    c.on('message', (_t, payload) => {
      try {
        handleEnvelope(JSON.parse(payload.toString()));
      } catch {
        // ignore
      }
    });
    const down = () => {
      if (layers[key] === 'open') setLayer(key, 'failed');
    };
    c.on('close', down);
    c.on('offline', down);
    c.on('error', () => setLayer(key, 'failed'));
  };

  // ---------- publish to all channels ----------
  function publish(msg: T) {
    if (closed) return;
    const env: Envelope<T> = { __mid: `${senderId}-${Math.random().toString(36).slice(2, 10)}`, d: msg };
    seenMids.add(env.__mid);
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
    const json = JSON.stringify(env);
    mqttClients.forEach((c) => {
      try {
        if (c.connected) c.publish(mqttTopic, json);
      } catch {
        // ignore
      }
    });
  }

  emitStatus();
  startPeer();
  MQTT_BROKERS.forEach((b) => startMqtt(b.key, b.url));
  emitStatus();
  // Same-device tabs: announce immediately
  publish(buildHello(senderId));

  return {
    senderId,
    send: (msg: T) => publish(msg),
    triggerHello: () => publish(buildHello(senderId)),
    close: () => {
      closed = true;
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      if (bc) {
        bc.close();
        bc = null;
      }
      destroyPeer();
      mqttClients.forEach((c) => {
        try {
          c.end(true);
        } catch {
          // ignore
        }
      });
      mqttClients.length = 0;
    },
  };
}
