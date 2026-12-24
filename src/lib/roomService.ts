import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ChatMessageDoc,
  ChatReplyRef,
  GameId,
  LudoColor,
  PlayerProfile,
  RoomDoc,
  RoomSeat,
} from '../types/game';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  applyDiceRoll,
  applyPawnMove,
  createInitialLudoState,
  pickSeatColor,
} from './ludo';
import { generateRoomCode } from './storage';

function makeMessageId(): string {
  const arr = new Uint8Array(8);
  crypto.getRandomValues(arr);
  const hex = Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `m_${Date.now().toString(36)}_${hex}`;
}

export async function createRoom(params: {
  game: GameId;
  maxPlayers: number;
  bet: number;
  profile: PlayerProfile;
}): Promise<{ ok: true; roomCode: string } | { ok: false; error: string }> {
  const { game, maxPlayers, bet, profile } = params;
  if (!profile.isOwner && profile.coins < bet) {
    return { ok: false, error: `Coin kamu kurang! Butuh ${bet.toLocaleString('id-ID')} coin.` };
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateRoomCode();
    const roomRef = doc(db, 'rooms', code);
    try {
      const snap = await getDoc(roomRef);
      if (snap.exists()) continue;

      const color: LudoColor = pickSeatColor([], maxPlayers);
      const seat: RoomSeat = {
        id: profile.id,
        name: profile.name,
        gender: profile.gender,
        avatarId: profile.avatarId ?? '',
        avatarColor: profile.avatarColor,
        isOwner: profile.isOwner,
        color,
        joinedAt: Date.now(),
      };

      const payload: RoomDoc = {
        id: code,
        game,
        hostId: profile.id,
        status: 'waiting',
        maxPlayers,
        bet,
        pot: bet,
        playerIds: [profile.id],
        seats: { [profile.id]: seat },
        ludo: null,
        winnerId: null,
        winnerName: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(roomRef, payload);
      return { ok: true, roomCode: code };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `rooms/${code}`);
    }
  }
  return { ok: false, error: 'Gagal membuat kode room, coba lagi.' };
}

export async function joinRoomByCode(params: {
  rawCode: string;
  expectedGame: GameId;
  profile: PlayerProfile;
}): Promise<{ ok: true; room: RoomDoc } | { ok: false; error: string }> {
  const code = params.rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) {
    return { ok: false, error: 'Kode room harus 6 karakter huruf/angka.' };
  }

  const roomRef = doc(db, 'rooms', code);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        return { ok: false as const, error: 'Room tidak ditemukan. Cek lagi kodenya!' };
      }
      const data = snap.data() as RoomDoc;
      if (data.game !== params.expectedGame) {
        return { ok: false as const, error: 'Kode ini milik game lain!' };
      }

      // Allow re-entering if already seated
      if (data.playerIds.includes(params.profile.id)) {
        return { ok: true as const, room: data };
      }

      if (data.status !== 'waiting') {
        return { ok: false as const, error: 'Game sudah mulai! Tunggu room berikutnya.' };
      }
      if (data.playerIds.length >= data.maxPlayers) {
        return { ok: false as const, error: 'Room sudah penuh!' };
      }
      if (!params.profile.isOwner && params.profile.coins < data.bet) {
        return {
          ok: false as const,
          error: `Coin kamu tidak cukup! Taruhan room ini ${data.bet.toLocaleString('id-ID')} coin.`,
        };
      }

      const existingColors = data.playerIds
        .map((pid) => data.seats[pid]?.color)
        .filter(Boolean) as LudoColor[];
      const assignedColor = pickSeatColor(existingColors, data.maxPlayers);

      const newSeat: RoomSeat = {
        id: params.profile.id,
        name: params.profile.name,
        gender: params.profile.gender,
        avatarId: params.profile.avatarId ?? '',
        avatarColor: params.profile.avatarColor,
        isOwner: params.profile.isOwner,
        color: assignedColor,
        joinedAt: Date.now(),
      };

      const nextPlayerIds = [...data.playerIds, params.profile.id];
      const nextSeats = { ...data.seats, [params.profile.id]: newSeat };
      const nextPot = data.pot + data.bet;

      tx.update(roomRef, {
        playerIds: nextPlayerIds,
        seats: nextSeats,
        pot: nextPot,
        updatedAt: serverTimestamp(),
      });

      return {
        ok: true as const,
        room: { ...data, playerIds: nextPlayerIds, seats: nextSeats, pot: nextPot },
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${code}`);
  }
}

export async function leaveRoom(roomId: string, playerId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const data = snap.data() as RoomDoc;
      if (!data.playerIds.includes(playerId)) return;

      const nextPlayerIds = data.playerIds.filter((id) => id !== playerId);
      const remainingHumans = nextPlayerIds.filter(
        (id) => !data.seats[id]?.isBot && !id.startsWith('bot_')
      );
      if (remainingHumans.length === 0) {
        tx.delete(roomRef);
        return;
      }

      const nextSeats = { ...data.seats };
      delete nextSeats[playerId];
      const nextHostId =
        data.hostId === playerId || data.seats[data.hostId]?.isBot || data.hostId.startsWith('bot_')
          ? remainingHumans[0]
          : data.hostId;
      const nextPot = data.status === 'waiting' ? Math.max(0, data.pot - data.bet) : data.pot;

      if (data.status === 'playing' && data.ludo) {
        const nextOrder = data.ludo.turnOrder.filter((id) => id !== playerId);
        if (nextOrder.length === 1) {
          const winnerId = nextOrder[0];
          const winnerName = nextSeats[winnerId]?.name ?? 'Pemain';
          tx.update(roomRef, {
            playerIds: nextPlayerIds,
            seats: nextSeats,
            hostId: nextHostId,
            status: 'finished',
            winnerId,
            winnerName,
            ludo: {
              ...data.ludo,
              turnOrder: nextOrder,
              turnIndex: 0,
              phase: 'finished',
              winnerId,
              winnerName,
            },
            updatedAt: serverTimestamp(),
          });
          return;
        }
        const nextTurnIdx = data.ludo.turnIndex % nextOrder.length;
        tx.update(roomRef, {
          playerIds: nextPlayerIds,
          seats: nextSeats,
          hostId: nextHostId,
          ludo: {
            ...data.ludo,
            turnOrder: nextOrder,
            turnIndex: nextTurnIdx,
            phase: 'roll',
            diceValue: null,
          },
          updatedAt: serverTimestamp(),
        });
        return;
      }

      if (data.status === 'playing' && data.snakes) {
        const nextOrder = data.snakes.turnOrder.filter((id) => id !== playerId);
        if (nextOrder.length === 1) {
          const winnerId = nextOrder[0];
          const winnerName = nextSeats[winnerId]?.name ?? 'Pemain';
          tx.update(roomRef, {
            playerIds: nextPlayerIds,
            seats: nextSeats,
            hostId: nextHostId,
            status: 'finished',
            winnerId,
            winnerName,
            snakes: { ...data.snakes, turnOrder: nextOrder, turnIndex: 0, winnerId, winnerName },
            updatedAt: serverTimestamp(),
          });
          return;
        }
        tx.update(roomRef, {
          playerIds: nextPlayerIds,
          seats: nextSeats,
          hostId: nextHostId,
          snakes: { ...data.snakes, turnOrder: nextOrder, turnIndex: data.snakes.turnIndex % nextOrder.length },
          updatedAt: serverTimestamp(),
        });
        return;
      }

      if (data.status === 'playing' && data.uno) {
        const nextOrder = data.uno.turnOrder.filter((id) => id !== playerId);
        if (nextOrder.length === 1) {
          const winnerId = nextOrder[0];
          const winnerName = nextSeats[winnerId]?.name ?? 'Pemain';
          tx.update(roomRef, {
            playerIds: nextPlayerIds,
            seats: nextSeats,
            hostId: nextHostId,
            status: 'finished',
            winnerId,
            winnerName,
            uno: { ...data.uno, turnOrder: nextOrder, turnIndex: 0, winnerId, winnerName },
            updatedAt: serverTimestamp(),
          });
          return;
        }
        tx.update(roomRef, {
          playerIds: nextPlayerIds,
          seats: nextSeats,
          hostId: nextHostId,
          uno: { ...data.uno, turnOrder: nextOrder, turnIndex: data.uno.turnIndex % nextOrder.length, drawnCard: null },
          updatedAt: serverTimestamp(),
        });
        return;
      }

      if (data.status === 'playing' && data.gartic) {
        const nextOrder = data.gartic.turnOrder.filter((id) => id !== playerId);
        if (nextOrder.length === 1) {
          const winnerId = nextOrder[0];
          const winnerName = nextSeats[winnerId]?.name ?? 'Pemain';
          tx.update(roomRef, {
            playerIds: nextPlayerIds,
            seats: nextSeats,
            hostId: nextHostId,
            status: 'finished',
            winnerId,
            winnerName,
            gartic: { ...data.gartic, turnOrder: nextOrder, drawerIndex: 0, phase: 'finished', winnerId, winnerName },
            updatedAt: serverTimestamp(),
          });
          return;
        }
        tx.update(roomRef, {
          playerIds: nextPlayerIds,
          seats: nextSeats,
          hostId: nextHostId,
          gartic: { ...data.gartic, turnOrder: nextOrder, drawerIndex: data.gartic.drawerIndex % nextOrder.length },
          updatedAt: serverTimestamp(),
        });
        return;
      }

      if (data.status === 'playing' && data.monopoly) {
        const nextOrder = data.monopoly.turnOrder.filter((id) => id !== playerId);
        const nextProps = { ...data.monopoly.properties };
        Object.keys(nextProps).forEach((k) => {
          if (nextProps[k].ownerId === playerId) delete nextProps[k];
        });
        const alive = nextOrder.filter((id) => !data.monopoly!.bankruptIds.includes(id));
        if (alive.length === 1) {
          const winnerId = alive[0];
          const winnerName = nextSeats[winnerId]?.name ?? 'Pemain';
          tx.update(roomRef, {
            playerIds: nextPlayerIds,
            seats: nextSeats,
            hostId: nextHostId,
            status: 'finished',
            winnerId,
            winnerName,
            monopoly: { ...data.monopoly, turnOrder: nextOrder, properties: nextProps, phase: 'finished', winnerId, winnerName },
            updatedAt: serverTimestamp(),
          });
          return;
        }
        tx.update(roomRef, {
          playerIds: nextPlayerIds,
          seats: nextSeats,
          hostId: nextHostId,
          monopoly: {
            ...data.monopoly,
            turnOrder: nextOrder,
            properties: nextProps,
            turnIndex: data.monopoly.turnIndex % nextOrder.length,
            phase: 'roll',
          },
          updatedAt: serverTimestamp(),
        });
        return;
      }

      tx.update(roomRef, {
        playerIds: nextPlayerIds,
        seats: nextSeats,
        hostId: nextHostId,
        pot: nextPot,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    // Deleting/leaving empty room shouldn't crash user navigation
    console.warn('Gagal keluar room:', error);
  }
}

export async function kickPlayer(
  roomId: string,
  requesterId: string,
  targetId: string
): Promise<{ ok: boolean; error?: string }> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return { ok: false, error: 'Room tidak ditemukan.' };
      const data = snap.data() as RoomDoc;
      if (data.hostId !== requesterId) {
        return { ok: false, error: 'Hanya host yang bisa mengeluarkan pemain.' };
      }
      if (data.seats[targetId]?.isOwner) {
        return { ok: false, error: 'OWNER tidak bisa dikeluarkan dari room!' };
      }
      if (!data.playerIds.includes(targetId)) return { ok: true };

      const nextPlayerIds = data.playerIds.filter((id) => id !== targetId);
      const nextSeats = { ...data.seats };
      delete nextSeats[targetId];
      const nextPot = Math.max(0, data.pot - data.bet);

      tx.update(roomRef, {
        playerIds: nextPlayerIds,
        seats: nextSeats,
        pot: nextPot,
        updatedAt: serverTimestamp(),
      });
      return { ok: true };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function startLudoMatch(roomId: string, hostId: string): Promise<{ ok: boolean; error?: string }> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return { ok: false, error: 'Room tidak ditemukan.' };
      const data = snap.data() as RoomDoc;
      if (data.hostId !== hostId) {
        return { ok: false, error: 'Hanya host yang bisa memulai game.' };
      }
      if (data.playerIds.length < 2) {
        return { ok: false, error: 'Minimal 2 pemain untuk mulai mabar!' };
      }
      const initialLudo = createInitialLudoState(data.seats, data.playerIds);
      tx.update(roomRef, {
        status: 'playing',
        ludo: initialLudo,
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

export async function rematchLudo(roomId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const data = snap.data() as RoomDoc;
      if (data.playerIds.length < 2) {
        tx.update(roomRef, {
          status: 'waiting',
          ludo: null,
          winnerId: null,
          winnerName: null,
          pot: data.bet * data.playerIds.length,
          updatedAt: serverTimestamp(),
        });
        return;
      }
      const freshLudo = createInitialLudoState(data.seats, data.playerIds);
      tx.update(roomRef, {
        status: 'playing',
        ludo: freshLudo,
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

export async function rollLudoDice(roomId: string, playerId: string): Promise<number | null> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return null;
      const data = snap.data() as RoomDoc;
      if (data.status !== 'playing' || !data.ludo) return null;
      if (data.ludo.turnOrder[data.ludo.turnIndex] !== playerId) return null;
      if (data.ludo.phase !== 'roll') return null;

      const arr = new Uint8Array(1);
      crypto.getRandomValues(arr);
      const rolled = (arr[0] % 6) + 1;

      const nextLudo = applyDiceRoll(data.ludo, data.seats, playerId, rolled);
      tx.update(roomRef, {
        ludo: nextLudo,
        updatedAt: serverTimestamp(),
      });
      return rolled;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function moveLudoPawn(
  roomId: string,
  playerId: string,
  pawnIndex: number
): Promise<boolean> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return false;
      const data = snap.data() as RoomDoc;
      if (data.status !== 'playing' || !data.ludo) return false;
      if (data.ludo.turnOrder[data.ludo.turnIndex] !== playerId) return false;
      if (data.ludo.phase !== 'move') return false;

      const nextLudo = applyPawnMove(data.ludo, data.seats, playerId, pawnIndex);
      if (nextLudo === data.ludo) return false;

      const isWin = nextLudo.phase === 'finished' && nextLudo.winnerId;
      tx.update(roomRef, {
        ludo: nextLudo,
        status: isWin ? 'finished' : 'playing',
        winnerId: isWin ? nextLudo.winnerId : null,
        winnerName: isWin ? nextLudo.winnerName : null,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export function subscribeToRoom(
  roomId: string,
  onData: (room: RoomDoc | null) => void,
  onError?: (err: Error) => void
): () => void {
  const roomRef = doc(db, 'rooms', roomId);
  return onSnapshot(
    roomRef,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
      } else {
        onData(snap.data() as RoomDoc);
      }
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.GET, `rooms/${roomId}`);
      } catch {
        // surfaced via onError
      }
    }
  );
}

export function subscribeToMessages(
  roomId: string,
  onData: (msgs: ChatMessageDoc[]) => void
): () => void {
  const msgsRef = collection(db, 'rooms', roomId, 'messages');
  const q = query(msgsRef, orderBy('createdAt', 'asc'), limit(80));
  return onSnapshot(
    q,
    (snap) => {
      const list: ChatMessageDoc[] = snap.docs.map((d) => d.data() as ChatMessageDoc);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, `rooms/${roomId}/messages`);
      } catch {
        // logged
      }
    }
  );
}

export async function sendChatMessage(params: {
  roomId: string;
  profile: PlayerProfile;
  text: string;
  isBigEmoji: boolean;
  replyTo?: ChatReplyRef | null;
}): Promise<void> {
  const cleanText = params.text.trim().slice(0, 400);
  if (!cleanText) return;
  const id = makeMessageId();
  const msgRef = doc(db, 'rooms', params.roomId, 'messages', id);
  const payload: ChatMessageDoc = {
    id,
    senderId: params.profile.id,
    senderName: params.profile.name,
    ...(params.profile.avatarId ? { senderAvatarId: params.profile.avatarId } : {}),
    senderAvatarColor: params.profile.avatarColor,
    senderGender: params.profile.gender,
    senderIsOwner: params.profile.isOwner,
    text: cleanText,
    isBigEmoji: params.isBigEmoji,
    replyTo: params.replyTo
      ? {
          id: params.replyTo.id,
          senderName: params.replyTo.senderName.slice(0, 24),
          text: params.replyTo.text.slice(0, 100),
        }
      : null,
    reactions: {},
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(msgRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `rooms/${params.roomId}/messages/${id}`);
  }
}

export async function toggleMessageReaction(params: {
  roomId: string;
  messageId: string;
  emoji: string;
  playerId: string;
}): Promise<void> {
  const msgRef = doc(db, 'rooms', params.roomId, 'messages', params.messageId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(msgRef);
      if (!snap.exists()) return;
      const data = snap.data() as ChatMessageDoc;
      const reactions: Record<string, string[]> = { ...(data.reactions || {}) };
      const current = Array.isArray(reactions[params.emoji]) ? [...reactions[params.emoji]] : [];
      const idx = current.indexOf(params.playerId);
      if (idx >= 0) {
        current.splice(idx, 1);
      } else {
        current.push(params.playerId);
      }
      if (current.length === 0) {
        delete reactions[params.emoji];
      } else {
        reactions[params.emoji] = current.slice(0, 20);
      }
      tx.update(msgRef, { reactions });
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `rooms/${params.roomId}/messages/${params.messageId}`
    );
  }
}

export async function deleteRoomSafe(roomId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'rooms', roomId));
  } catch {
    // ignore
  }
}

export async function updateRoomSeatProfile(
  roomId: string,
  profile: PlayerProfile
): Promise<void> {
  try {
    const roomRef = doc(db, 'rooms', roomId);
    const snap = await getDoc(roomRef);
    if (!snap.exists()) return;
    const data = snap.data() as RoomDoc;
    const seat = data.seats[profile.id];
    if (!seat) return;
    await updateDoc(roomRef, {
      [`seats.${profile.id}.name`]: profile.name,
      [`seats.${profile.id}.avatarId`]: profile.avatarId ?? '',
      [`seats.${profile.id}.avatarColor`]: profile.avatarColor,
      [`seats.${profile.id}.gender`]: profile.gender,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // optional sync
  }
}
