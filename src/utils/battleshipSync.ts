import type { CellCoord } from '../engine/battleship';
import { createRoomTransport, type RoomSyncStatus } from './roomTransport';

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
  let curName = initialName;
  let curReady = false;

  const transport = createRoomTransport<BattleshipMessage>(
    `fantasie-spielewelt-schiffe-${roomCode}`,
    'ship',
    (senderId) => ({
      type: 'HELLO',
      senderId,
      name: curName,
      roomCode,
      ready: curReady,
    }),
    onStatus,
    onMessage,
  );

  return {
    senderId: transport.senderId,
    send: transport.send,
    updatePresence: (name: string, ready: boolean) => {
      if (name === curName && ready === curReady) return;
      curName = name;
      curReady = ready;
      transport.triggerHello();
    },
    close: transport.close,
  };
}
