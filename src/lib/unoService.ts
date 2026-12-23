import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  RoomDoc,
  UnoCard,
  UnoColor,
  UnoHandDoc,
  UnoState,
} from '../types/game';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  canPlayUnoCard,
  createUnoDeck,
  drawFromPiles,
  formatUnoCardLabel,
  nextTurnIndex,
} from './uno';

export function subscribeToUnoHand(
  roomId: string,
  playerId: string,
  onData: (cards: UnoCard[]) => void
): () => void {
  const ref = doc(db, 'rooms', roomId, 'unoHands', playerId);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData([]);
      } else {
        const d = snap.data() as UnoHandDoc;
        onData(Array.isArray(d.cards) ? d.cards : []);
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, `rooms/${roomId}/unoHands/${playerId}`);
      } catch {
        // logged
      }
    }
  );
}

export async function startUnoMatch(
  roomId: string,
  hostId: string
): Promise<{ ok: boolean; error?: string }> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    const snap = await runTransaction(db, async (tx) => {
      const s = await tx.get(roomRef);
      if (!s.exists()) return null;
      return s.data() as RoomDoc;
    });
    if (!snap) return { ok: false, error: 'Room tidak ditemukan.' };
    if (snap.hostId !== hostId) return { ok: false, error: 'Hanya host yang bisa memulai.' };
    if (snap.playerIds.length < 2) return { ok: false, error: 'Minimal 2 pemain untuk mulai!' };

    const deck = createUnoDeck();
    const hands: Record<string, UnoCard[]> = {};
    const handCounts: Record<string, number> = {};
    const unoCalled: Record<string, boolean> = {};

    for (const pid of snap.playerIds) {
      const h: UnoCard[] = [];
      for (let i = 0; i < 7; i++) {
        const c = deck.pop();
        if (c) h.push(c);
      }
      hands[pid] = h;
      handCounts[pid] = h.length;
      unoCalled[pid] = false;
    }

    // Flip first non-wild card as starter
    let firstTop = deck.pop()!;
    while (firstTop.color === 'wild') {
      deck.unshift(firstTop);
      firstTop = deck.pop()!;
    }

    const unoState: UnoState = {
      turnOrder: [...snap.playerIds],
      turnIndex: 0,
      direction: 1,
      topCard: firstTop,
      activeColor: firstTop.color as Exclude<UnoColor, 'wild'>,
      drawPile: deck,
      discardPile: [firstTop],
      handCounts,
      unoCalled,
      unoVulnerableId: null,
      mustChooseColor: false,
      drawnCard: null,
      lastEvent: `Game mulai! Kartu awal: ${formatUnoCardLabel(firstTop)}`,
      eventSeq: 1,
      winnerId: null,
      winnerName: null,
    };

    const batch = writeBatch(db);
    for (const pid of snap.playerIds) {
      batch.set(doc(db, 'rooms', roomId, 'unoHands', pid), {
        playerId: pid,
        cards: hands[pid],
        updatedAt: serverTimestamp(),
      });
    }
    batch.update(roomRef, {
      status: 'playing',
      uno: unoState,
      winnerId: null,
      winnerName: null,
      pot: snap.bet * snap.playerIds.length,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return { ok: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rooms/${roomId}`);
  }
}

export async function playUnoCard(params: {
  roomId: string;
  playerId: string;
  cardId: string;
  chosenColor?: Exclude<UnoColor, 'wild'>;
}): Promise<{ ok: boolean; error?: string }> {
  const { roomId, playerId, cardId, chosenColor } = params;
  const roomRef = doc(db, 'rooms', roomId);
  const myHandRef = doc(db, 'rooms', roomId, 'unoHands', playerId);

  try {
    return await runTransaction(db, async (tx) => {
      const [roomSnap, myHandSnap] = await Promise.all([tx.get(roomRef), tx.get(myHandRef)]);
      if (!roomSnap.exists() || !myHandSnap.exists()) {
        return { ok: false, error: 'Data room tidak ditemukan.' };
      }
      const room = roomSnap.data() as RoomDoc;
      const uno = room.uno;
      if (!uno || room.status !== 'playing') return { ok: false, error: 'Game tidak aktif.' };
      if (uno.turnOrder[uno.turnIndex] !== playerId) {
        return { ok: false, error: 'Bukan giliran kamu.' };
      }

      const myHand = [...((myHandSnap.data() as UnoHandDoc).cards || [])];
      const idx = myHand.findIndex((c) => c.id === cardId);
      if (idx === -1) return { ok: false, error: 'Kartu tidak ada di tanganmu.' };
      const card = myHand[idx];

      if (!canPlayUnoCard(card, uno.topCard, uno.activeColor)) {
        return { ok: false, error: 'Kartu ini tidak cocok!' };
      }
      if (card.color === 'wild' && !chosenColor) {
        return { ok: false, error: 'Pilih warna terlebih dahulu!' };
      }

      // Remove from hand
      myHand.splice(idx, 1);
      const nextColor: Exclude<UnoColor, 'wild'> =
        card.color === 'wild' ? chosenColor! : card.color;

      const order = uno.turnOrder;
      const pCount = order.length;
      let nextDirection: 1 | -1 = uno.direction;
      let steps = 1;
      let drawPile = [...uno.drawPile];
      const discardPile = [...uno.discardPile, card];
      const handCounts = { ...uno.handCounts, [playerId]: myHand.length };
      const unoCalled = { ...uno.unoCalled };
      const myName = room.seats[playerId]?.name ?? 'Pemain';

      // Clear previous vulnerable if someone else moves
      let unoVulnerableId: string | null = null;
      if (myHand.length === 1) {
        if (!unoCalled[playerId]) {
          unoVulnerableId = playerId;
        }
      } else {
        unoCalled[playerId] = false;
      }

      let note = `${myName} mengeluarkan ${formatUnoCardLabel(card)}`;
      let affectedTargetRef = null;
      let affectedTargetCards: UnoCard[] | null = null;
      let victimId: string | null = null;

      if (card.value === 'reverse') {
        nextDirection = (uno.direction * -1) as 1 | -1;
        if (pCount === 2) {
          steps = 2; // In 2-player, Reverse acts as Skip!
          note = `${myName} main Reverse! Lawan dilewati.`;
        } else {
          note = `${myName} membalik arah permainan!`;
        }
      } else if (card.value === 'skip') {
        steps = 2;
        const skippedPid = order[nextTurnIndex(uno.turnIndex, pCount, nextDirection, 1)];
        note = `${myName} Skip giliran ${room.seats[skippedPid]?.name ?? 'lawan'}!`;
      } else if (card.value === 'draw2' || card.value === 'wild4') {
        const penalty = card.value === 'draw2' ? 2 : 4;
        victimId = order[nextTurnIndex(uno.turnIndex, pCount, nextDirection, 1)];
        const victimRef = doc(db, 'rooms', roomId, 'unoHands', victimId);
        const victimSnap = await tx.get(victimRef);
        const victimCards = victimSnap.exists()
          ? [...((victimSnap.data() as UnoHandDoc).cards || [])]
          : [];
        const drawRes = drawFromPiles(drawPile, discardPile, penalty);
        drawPile = drawRes.drawPile;
        affectedTargetRef = victimRef;
        affectedTargetCards = [...victimCards, ...drawRes.drawn];
        handCounts[victimId] = affectedTargetCards.length;
        unoCalled[victimId] = false;
        steps = 2;
        note = `${myName} lempar ${card.value === 'draw2' ? '+2' : 'Wild +4'}! ${room.seats[victimId]?.name ?? 'Lawan'} ambil ${penalty} kartu.`;
      } else if (card.value === 'wild') {
        note = `${myName} pilih Wild warna ${nextColor === 'red' ? 'Merah' : nextColor === 'yellow' ? 'Kuning' : nextColor === 'green' ? 'Hijau' : 'Biru'}!`;
      }

      const isWin = myHand.length === 0;
      const nextUno: UnoState = {
        ...uno,
        direction: nextDirection,
        turnIndex: isWin
          ? uno.turnIndex
          : nextTurnIndex(uno.turnIndex, pCount, nextDirection, steps),
        topCard: card,
        activeColor: nextColor,
        drawPile,
        discardPile,
        handCounts,
        unoCalled,
        unoVulnerableId: isWin ? null : unoVulnerableId,
        mustChooseColor: false,
        drawnCard: null,
        lastEvent: isWin ? `${myName} HABIS KARTU & MENANG UNO!` : note,
        eventSeq: uno.eventSeq + 1,
        winnerId: isWin ? playerId : null,
        winnerName: isWin ? myName : null,
      };

      tx.set(myHandRef, {
        playerId,
        cards: myHand,
        updatedAt: serverTimestamp(),
      });
      if (affectedTargetRef && affectedTargetCards && victimId) {
        tx.set(affectedTargetRef, {
          playerId: victimId,
          cards: affectedTargetCards,
          updatedAt: serverTimestamp(),
        });
      }
      tx.update(roomRef, {
        uno: nextUno,
        status: isWin ? 'finished' : 'playing',
        winnerId: isWin ? playerId : null,
        winnerName: isWin ? myName : null,
        updatedAt: serverTimestamp(),
      });
      return { ok: true };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function drawUnoCard(roomId: string, playerId: string): Promise<UnoCard | null> {
  const roomRef = doc(db, 'rooms', roomId);
  const myHandRef = doc(db, 'rooms', roomId, 'unoHands', playerId);

  try {
    return await runTransaction(db, async (tx) => {
      const [roomSnap, myHandSnap] = await Promise.all([tx.get(roomRef), tx.get(myHandRef)]);
      if (!roomSnap.exists() || !myHandSnap.exists()) return null;
      const room = roomSnap.data() as RoomDoc;
      const uno = room.uno;
      if (!uno || room.status !== 'playing') return null;
      if (uno.turnOrder[uno.turnIndex] !== playerId) return null;
      if (uno.drawnCard) return null;

      const drawRes = drawFromPiles(uno.drawPile, uno.discardPile, 1);
      const picked = drawRes.drawn[0];
      if (!picked) return null;

      const myHand = [...((myHandSnap.data() as UnoHandDoc).cards || []), picked];
      const playable = canPlayUnoCard(picked, uno.topCard, uno.activeColor);
      const myName = room.seats[playerId]?.name ?? 'Pemain';

      const nextUno: UnoState = {
        ...uno,
        drawPile: drawRes.drawPile,
        discardPile: drawRes.discardPile,
        handCounts: { ...uno.handCounts, [playerId]: myHand.length },
        unoCalled: { ...uno.unoCalled, [playerId]: false },
        unoVulnerableId: uno.unoVulnerableId === playerId ? null : uno.unoVulnerableId,
        drawnCard: playable ? picked : null,
        turnIndex: playable
          ? uno.turnIndex
          : nextTurnIndex(uno.turnIndex, uno.turnOrder.length, uno.direction, 1),
        lastEvent: playable
          ? `${myName} ambil kartu — bisa langsung keluar!`
          : `${myName} ambil 1 kartu & lewati giliran.`,
        eventSeq: uno.eventSeq + 1,
      };

      tx.set(myHandRef, {
        playerId,
        cards: myHand,
        updatedAt: serverTimestamp(),
      });
      tx.update(roomRef, { uno: nextUno, updatedAt: serverTimestamp() });
      return picked;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function passUnoAfterDraw(roomId: string, playerId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      const uno = room.uno;
      if (!uno || uno.turnOrder[uno.turnIndex] !== playerId) return;
      const myName = room.seats[playerId]?.name ?? 'Pemain';
      tx.update(roomRef, {
        uno: {
          ...uno,
          drawnCard: null,
          turnIndex: nextTurnIndex(uno.turnIndex, uno.turnOrder.length, uno.direction, 1),
          lastEvent: `${myName} simpan kartu & lewati giliran.`,
          eventSeq: uno.eventSeq + 1,
        },
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function callUno(roomId: string, playerId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      const uno = room.uno;
      if (!uno) return;
      const myName = room.seats[playerId]?.name ?? 'Pemain';
      tx.update(roomRef, {
        uno: {
          ...uno,
          unoCalled: { ...uno.unoCalled, [playerId]: true },
          unoVulnerableId: uno.unoVulnerableId === playerId ? null : uno.unoVulnerableId,
          lastEvent: `${myName} teriak UNO!`,
          eventSeq: uno.eventSeq + 1,
        },
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function catchUnoForgetful(roomId: string, catcherId: string): Promise<boolean> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return false;
      const room = snap.data() as RoomDoc;
      const uno = room.uno;
      if (!uno || !uno.unoVulnerableId || uno.unoVulnerableId === catcherId) return false;
      const targetId = uno.unoVulnerableId;
      const targetRef = doc(db, 'rooms', roomId, 'unoHands', targetId);
      const targetSnap = await tx.get(targetRef);
      const targetCards = targetSnap.exists()
        ? [...((targetSnap.data() as UnoHandDoc).cards || [])]
        : [];
      const drawRes = drawFromPiles(uno.drawPile, uno.discardPile, 2);
      const updatedCards = [...targetCards, ...drawRes.drawn];

      const catcherName = room.seats[catcherId]?.name ?? 'Pemain';
      const targetName = room.seats[targetId]?.name ?? 'Pemain';

      tx.set(targetRef, {
        playerId: targetId,
        cards: updatedCards,
        updatedAt: serverTimestamp(),
      });
      tx.update(roomRef, {
        uno: {
          ...uno,
          drawPile: drawRes.drawPile,
          discardPile: drawRes.discardPile,
          handCounts: { ...uno.handCounts, [targetId]: updatedCards.length },
          unoVulnerableId: null,
          lastEvent: `${catcherName} menangkap ${targetName} lupa bilang UNO! Ambil 2 kartu!`,
          eventSeq: uno.eventSeq + 1,
        },
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}
