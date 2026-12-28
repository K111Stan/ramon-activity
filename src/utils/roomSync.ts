import mqtt, { type MqttClient } from 'mqtt';
import type { FigureTrait } from '../data/werIstEs';
import type { FigureType } from '../types/game';

export type RoomSyncStatus = 'disconnected' | 'connecting' | 'waiting' | 'connected' | 'error';

export type RoomMessage =
  | { type: 'HELLO'; senderId: string; name: string; openCount: number }
  | { type: 'OPEN_COUNT'; senderId: string; openCount: number }
  | { type: 'ASK'; senderId: string; questionLabel: string; trait: FigureTrait }
  | { type: 'ANSWER'; senderId: string; questionLabel: string; answer: boolean }
  | { type: 'GUESS'; senderId: string; figureId: FigureType }
  | { type: 'GUESS_RESULT'; senderId: string; guessedFigureId: FigureType; correct: boolean; actualFigureId: FigureType }
  | { type: 'REMATCH'; senderId: string; newSeedSuffix: string };

const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
];

export interface RoomConnection {
  senderId: string;
  send: (msg: RoomMessage) => void;
  close: () => void;
}

export function connectToRoom(
  roomCode: string,
  playerName: string,
  onStatus: (status: RoomSyncStatus) => void,
  onMessage: (msg: RoomMessage) => void,
): RoomConnection {
  const senderId = `dev-${Math.random().toString(36).slice(2, 10)}`;
  const topic = `fantasie-spielewelt/weristes/${roomCode}`;
  let brokerIdx = 0;
  let closed = false;
  let client: MqttClient | null = null;
  let partnerSeen = false;

  const startClient = () => {
    if (closed) return;
    onStatus('connecting');
    const url = BROKERS[brokerIdx % BROKERS.length];

    const c = mqtt.connect(url, {
      clientId: `${senderId}-${Date.now()}`,
      clean: true,
      connectTimeout: 7000,
      reconnectPeriod: 4000,
    });
    client = c;

    c.on('connect', () => {
      if (closed) {
        c.end(true);
        return;
      }
      c.subscribe(topic, { qos: 0 }, (err) => {
        if (err) {
          onStatus('error');
          return;
        }
        onStatus(partnerSeen ? 'connected' : 'waiting');
        c.publish(
          topic,
          JSON.stringify({
            type: 'HELLO',
            senderId,
            name: playerName,
            openCount: 24,
          } satisfies RoomMessage),
        );
      });
    });

    c.on('message', (_t, payload) => {
      if (closed) return;
      try {
        const parsed = JSON.parse(payload.toString()) as RoomMessage;
        if (!parsed || parsed.senderId === senderId) return;
        if (!partnerSeen) {
          partnerSeen = true;
          onStatus('connected');
        }
        onMessage(parsed);
      } catch {
        // Ignore malformed packets
      }
    });

    c.on('error', () => {
      if (closed) return;
      brokerIdx += 1;
      if (brokerIdx < BROKERS.length) {
        c.end(true);
        startClient();
      } else {
        onStatus('error');
      }
    });
  };

  startClient();

  return {
    senderId,
    send: (msg: RoomMessage) => {
      if (closed || !client || !client.connected) return;
      client.publish(topic, JSON.stringify(msg));
    },
    close: () => {
      closed = true;
      if (client) {
        client.end(true);
        client = null;
      }
    },
  };
}
