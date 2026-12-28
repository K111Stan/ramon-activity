import type { FigureTrait } from '../data/werIstEs';
import type { FigureType } from '../types/game';
import {
  createRoomTransport,
  type PartnerDisconnectReason,
  type RoomSyncStatus,
} from './roomTransport';

export type { PartnerDisconnectReason, RoomSyncStatus };

export type RoomMessage =
  | { type: 'HELLO'; senderId: string; name: string; roomCode: string; inGame: boolean; openCount: number }
  | { type: 'START_ROUND'; senderId: string; roomCode: string }
  | { type: 'SYNC_STATE'; senderId: string; roomCode: string; openCount: number }
  | { type: 'OPEN_COUNT'; senderId: string; openCount: number }
  | { type: 'ASK'; senderId: string; questionLabel: string; trait: FigureTrait }
  | { type: 'ANSWER'; senderId: string; questionLabel: string; answer: boolean }
  | { type: 'GUESS'; senderId: string; figureId: FigureType }
  | { type: 'GUESS_RESULT'; senderId: string; guessedFigureId: FigureType; correct: boolean; actualFigureId: FigureType };

export interface RoomConnection {
  senderId: string;
  send: (msg: RoomMessage) => void;
  updatePresence: (name: string, inGame: boolean, openCount: number) => void;
  close: () => void;
}

export function connectToRoom(
  roomCode: string,
  initialName: string,
  onStatus: (status: RoomSyncStatus) => void,
  onMessage: (msg: RoomMessage) => void,
  onPartnerDisconnect?: (reason: PartnerDisconnectReason) => void,
): RoomConnection {
  let curName = initialName;
  let curInGame = false;
  let curOpenCount = 24;

  const transport = createRoomTransport<RoomMessage>(
    `fantasie-spielewelt-weristes-${roomCode}`,
    'dev',
    (senderId) => ({
      type: 'HELLO',
      senderId,
      name: curName,
      roomCode,
      inGame: curInGame,
      openCount: curOpenCount,
    }),
    onStatus,
    onMessage,
    onPartnerDisconnect,
  );

  return {
    senderId: transport.senderId,
    send: transport.send,
    updatePresence: (name: string, inGame: boolean, openCount: number) => {
      if (name === curName && inGame === curInGame && openCount === curOpenCount) return;
      curName = name;
      curInGame = inGame;
      curOpenCount = openCount;
      transport.triggerHello();
    },
    close: transport.close,
  };
}
