import mqtt, { type MqttClient } from 'mqtt';
import type { CellCoord } from '../engine/battleship';
import type { RoomSyncStatus } from './roomSync';

export type BattleshipMessage =
  | { type: 'HELLO'; senderId: string; name: string; roomCode: string; ready: boolean }
  | { type: 'START_ROUND'; senderId: string; roomCode: string }
  | { type: 'SHOT'; senderId: string; r: number; c: number }
  | {
      type: 'SHOT_RESULT';
      senderId: string;
      r: number;
      c: number;
      outcome: 'miss' | 'hit' | 'sunk';
      shipName?: string;
      sunkCells?: CellCoord[];
      allSunk: boolean;
    };

const BROKERS = [
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://broker.emqx.io:8084/mqtt',
];

export interface BattleshipConnection {
  senderId: string;
  send: (msg: BattleshipMessage) => void;
  updatePresence: (name: string, ready: boolean) => void;
  close: () => void;
}

export function connectBattleshipRoom(
  roomCode: string,
  initialName: string,
  onStatus: (status: RoomSyncStatus) => void,
  onMessage: (msg: BattleshipMessage) => void,
): BattleshipConnection {
  const senderId = `ship-${Math.random().toString(36).slice(2, 10)}`;
  const topic = `fantasie-spielewelt/schiffe/${roomCode}`;
  let brokerIdx = 0;
  let closed = false;
  let client: MqttClient | null = null;
  let partnerSeen = false;
  let lastPartnerAt = 0;
  let heartbeatId: number | null = null;

  let curName = initialName;
  let curReady = false;

  let bc: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(topic);
    }
  } catch {
    bc = null;
  }

  const handleIncoming = (parsed: BattleshipMessage) => {
    if (closed || !parsed || parsed.senderId === senderId) return;
    const wasSeen = partnerSeen;
    partnerSeen = true;
    lastPartnerAt = Date.now();
    if (!wasSeen) {
      onStatus('connected');
      publishHello();
    }
    onMessage(parsed);
  };

  if (bc) {
    bc.onmessage = (ev) => {
      handleIncoming(ev.data as BattleshipMessage);
    };
  }

  const publishMsg = (msg: BattleshipMessage) => {
    if (closed) return;
    if (client && client.connected) {
      client.publish(topic, JSON.stringify(msg));
    }
    try {
      bc?.postMessage(msg);
    } catch {
      // Ignore BroadcastChannel errors
    }
  };

  const publishHello = () => {
    if (closed) return;
    publishMsg({
      type: 'HELLO',
      senderId,
      name: curName,
      roomCode,
      ready: curReady,
    } satisfies BattleshipMessage);
  };

  const startClient = () => {
    if (closed) return;
    onStatus('connecting');
    const url = BROKERS[brokerIdx % BROKERS.length];

    let settled = false;
    const c = mqtt.connect(url, {
      clientId: `${senderId}-${Date.now()}`,
      clean: true,
      connectTimeout: 5500,
      reconnectPeriod: 3500,
    });
    client = c;

    const failOver = () => {
      if (closed || settled) return;
      settled = true;
      window.clearTimeout(watchdogId);
      c.end(true);
      brokerIdx += 1;
      if (brokerIdx < BROKERS.length) {
        startClient();
      } else if (!partnerSeen) {
        onStatus('error');
      }
    };

    const watchdogId = window.setTimeout(failOver, 6000);

    c.on('connect', () => {
      if (closed) {
        window.clearTimeout(watchdogId);
        c.end(true);
        return;
      }
      settled = true;
      window.clearTimeout(watchdogId);
      c.subscribe(topic, { qos: 0 }, (err) => {
        if (err) {
          if (!partnerSeen) onStatus('error');
          return;
        }
        onStatus(partnerSeen ? 'connected' : 'waiting');
        publishHello();
        if (heartbeatId !== null) window.clearInterval(heartbeatId);
        heartbeatId = window.setInterval(() => {
          publishHello();
          if (partnerSeen && Date.now() - lastPartnerAt > 9000) {
            partnerSeen = false;
            onStatus('waiting');
          }
        }, 2000);
      });
    });

    c.on('message', (_t, payload) => {
      if (closed) return;
      try {
        const parsed = JSON.parse(payload.toString()) as BattleshipMessage;
        handleIncoming(parsed);
      } catch {
        // Ignore malformed packets
      }
    });

    c.on('error', () => {
      failOver();
    });
  };

  startClient();

  return {
    senderId,
    send: (msg: BattleshipMessage) => {
      publishMsg(msg);
    },
    updatePresence: (name: string, ready: boolean) => {
      curName = name;
      curReady = ready;
      publishHello();
    },
    close: () => {
      closed = true;
      if (heartbeatId !== null) {
        window.clearInterval(heartbeatId);
        heartbeatId = null;
      }
      if (bc) {
        bc.close();
        bc = null;
      }
      if (client) {
        client.end(true);
        client = null;
      }
    },
  };
}
