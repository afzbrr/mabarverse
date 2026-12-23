import { doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { RoomDoc } from '../types/game';
import { db, handleFirestoreError, OperationType } from './firebase';
import { applySnakesRoll, createInitialSnakesState } from './snakes';

export async function startSnakesMatch(
  roomId: string,
  hostId: string
): Promise<{ ok: boolean; error?: string }> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return { ok: false, error: 'Room tidak ditemukan.' };
      const data = snap.data() as RoomDoc;
      if (data.hostId !== hostId) return { ok: false, error: 'Hanya host yang bisa memulai.' };
      if (data.playerIds.length < 2) return { ok: false, error: 'Minimal 2 pemain untuk mulai!' };
      tx.update(roomRef, {
        status: 'playing',
        snakes: createInitialSnakesState(data.playerIds),
        winnerId: null,
        winnerName: null,
        updatedAt: serverTimestamp(),
      });
      return { ok: true };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function rollSnakesDice(roomId: string, playerId: string): Promise<number | null> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return null;
      const data = snap.data() as RoomDoc;
      if (data.status !== 'playing' || !data.snakes) return null;
      if (data.snakes.turnOrder[data.snakes.turnIndex] !== playerId) return null;

      const arr = new Uint8Array(1);
      crypto.getRandomValues(arr);
      const rolled = (arr[0] % 6) + 1;
      const next = applySnakesRoll(data.snakes, data.seats, playerId, rolled);

      tx.update(roomRef, {
        snakes: next,
        status: next.winnerId ? 'finished' : 'playing',
        winnerId: next.winnerId,
        winnerName: next.winnerName,
        updatedAt: serverTimestamp(),
      });
      return rolled;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function rematchSnakes(roomId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const data = snap.data() as RoomDoc;
      if (data.playerIds.length < 2) {
        tx.update(roomRef, {
          status: 'waiting',
          snakes: null,
          winnerId: null,
          winnerName: null,
          pot: data.bet * data.playerIds.length,
          updatedAt: serverTimestamp(),
        });
        return;
      }
      tx.update(roomRef, {
        status: 'playing',
        snakes: createInitialSnakesState(data.playerIds),
        winnerId: null,
        winnerName: null,
        pot: data.bet * data.playerIds.length,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}
