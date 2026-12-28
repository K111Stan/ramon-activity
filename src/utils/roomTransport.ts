import mqtt, { type MqttClient } from 'mqtt';

export type RoomSyncStatus = 'disconnected' | 'connecting' | 'waiting' | 'connected' | 'error';

export interface BaseRoomMessage {
  type: string;
  senderId: string;
}

const MQTT_BROKERS = [
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://broker.emqx.io:8084/mqtt',
];

export interface RoomTransport<T extends BaseRoomMessage> {
  senderId: string;
  send: (msg: T) => void;
  triggerHello: () => void;
  close: () => void;
}

/**
 * Connects two devices using a room topic with three layers:
 * 1. BroadcastChannel (instant same-device / multi-tab sync)
 * 2. ntfy.sh HTTPS SSE + POST on standard port 443 (works behind routers, mobile networks, iOS Safari)
 * 3. MQTT over WSS fallback (broker.hivemq.com / broker.emqx.io)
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
  const ntfyUrl = `https://ntfy.sh/${safeTopic}`;
  const mqttTopic = `fantasie-spielewelt/${safeTopic}`;
  const connectedAtSec = Math.floor(Date.now() / 1000);

  let closed = false;
  let partnerSeen = false;
  let bc: BroadcastChannel | null = null;
  let es: EventSource | null = null;
  let mqttClient: MqttClient | null = null;
  let mqttBrokerIdx = 0;
  let mode: 'ntfy' | 'mqtt' = 'ntfy';
  const seenNtfyIds = new Set<string>();

  const handleIncoming = (parsed: T) => {
    if (closed || !parsed || parsed.senderId === senderId) return;
    const wasSeen = partnerSeen;
    partnerSeen = true;
    if (!wasSeen) {
      onStatus('connected');
      publishMsg(buildHello(senderId));
    }
    onMessage(parsed);
  };

  // 1. Same-device BroadcastChannel
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(safeTopic);
      bc.onmessage = (ev) => {
        handleIncoming(ev.data as T);
      };
    }
  } catch {
    bc = null;
  }

  const publishMsg = (msg: T) => {
    if (closed) return;
    try {
      bc?.postMessage(msg);
    } catch {
      // Ignore BroadcastChannel errors
    }

    if (mode === 'ntfy') {
      fetch(ntfyUrl, {
        method: 'POST',
        body: JSON.stringify(msg),
      })
        .then((res) => {
          if (res.status === 429 && !closed) {
            // Rate-limited on ntfy.sh -> switch to MQTT fallback seamlessly
            startMqttFallback();
          }
        })
        .catch(() => {
          if (!closed) {
            startMqttFallback();
          }
        });
    } else if (mqttClient && mqttClient.connected) {
      mqttClient.publish(mqttTopic, JSON.stringify(msg));
    }
  };

  // 3. MQTT WSS Fallback
  const startMqttFallback = () => {
    if (closed || mode === 'mqtt') return;
    mode = 'mqtt';
    if (es) {
      es.close();
      es = null;
    }

    const connectBroker = () => {
      if (closed) return;
      if (!partnerSeen) onStatus('connecting');
      const url = MQTT_BROKERS[mqttBrokerIdx % MQTT_BROKERS.length];
      let settled = false;

      const c = mqtt.connect(url, {
        clientId: `${senderId}-${Date.now()}`,
        clean: true,
        connectTimeout: 5500,
        reconnectPeriod: 3500,
      });
      mqttClient = c;

      const failOver = () => {
        if (closed || settled) return;
        settled = true;
        window.clearTimeout(watchdogId);
        c.end(true);
        mqttBrokerIdx += 1;
        if (mqttBrokerIdx < MQTT_BROKERS.length) {
          connectBroker();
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
        c.subscribe(mqttTopic, { qos: 0 }, (err) => {
          if (err) {
            if (!partnerSeen) onStatus('error');
            return;
          }
          onStatus(partnerSeen ? 'connected' : 'waiting');
          publishMsg(buildHello(senderId));
        });
      });

      c.on('message', (_t, payload) => {
        if (closed) return;
        try {
          const parsed = JSON.parse(payload.toString()) as T;
          handleIncoming(parsed);
        } catch {
          // Ignore malformed packets
        }
      });

      c.on('error', () => {
        failOver();
      });
    };

    connectBroker();
  };

  // 2. Primary: ntfy.sh HTTPS SSE on port 443
  const startNtfy = () => {
    if (closed) return;
    if (typeof EventSource === 'undefined') {
      startMqttFallback();
      return;
    }

    onStatus('connecting');
    let opened = false;
    const sse = new EventSource(`${ntfyUrl}/sse?since=30s`);
    es = sse;

    const openWatchdog = window.setTimeout(() => {
      if (!opened && !closed) {
        sse.close();
        startMqttFallback();
      }
    }, 6000);

    sse.onopen = () => {
      if (closed) {
        sse.close();
        return;
      }
      opened = true;
      window.clearTimeout(openWatchdog);
      onStatus(partnerSeen ? 'connected' : 'waiting');
      publishMsg(buildHello(senderId));
    };

    sse.onmessage = (ev) => {
      if (closed) return;
      try {
        const envelope = JSON.parse(ev.data) as {
          id?: string;
          time?: number;
          event?: string;
          message?: string;
        };
        if (envelope.event !== 'message' || !envelope.message) return;
        if (envelope.id) {
          if (seenNtfyIds.has(envelope.id)) return;
          seenNtfyIds.add(envelope.id);
        }
        const parsed = JSON.parse(envelope.message) as T;
        // Ignore stale non-HELLO game events from before we joined
        if (
          parsed.type !== 'HELLO' &&
          typeof envelope.time === 'number' &&
          envelope.time < connectedAtSec - 2
        ) {
          return;
        }
        handleIncoming(parsed);
      } catch {
        // Ignore non-JSON or keepalive frames
      }
    };

    sse.onerror = () => {
      if (closed) return;
      if (!opened) {
        window.clearTimeout(openWatchdog);
        sse.close();
        startMqttFallback();
      }
      // If already opened, browser EventSource automatically reconnects cleanly
    };
  };

  startNtfy();

  return {
    senderId,
    send: (msg: T) => {
      publishMsg(msg);
    },
    triggerHello: () => {
      publishMsg(buildHello(senderId));
    },
    close: () => {
      closed = true;
      if (bc) {
        bc.close();
        bc = null;
      }
      if (es) {
        es.close();
        es = null;
      }
      if (mqttClient) {
        mqttClient.end(true);
        mqttClient = null;
      }
    },
  };
}
