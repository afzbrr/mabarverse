import { doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { MonopolyPropertyState, MonopolyState, RoomDoc } from '../types/game';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  calculateTileRent,
  CHANCE_CARDS,
  CHEST_CARDS,
  COLOR_GROUP_TILES,
  hasFullColorGroup,
  MONOPOLY_JAIL_BAIL,
  MONOPOLY_PASS_START,
  MONOPOLY_START_CASH,
  MONOPOLY_TILES,
} from './monopolyData';

function randomInt(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

export function createInitialMonopolyState(playerIds: string[]): MonopolyState {
  const positions: Record<string, number> = {};
  const cash: Record<string, number> = {};
  const jailTurns: Record<string, number> = {};
  const jailFreeCards: Record<string, number> = {};
  playerIds.forEach((pid) => {
    positions[pid] = 0;
    cash[pid] = MONOPOLY_START_CASH;
    jailTurns[pid] = 0;
    jailFreeCards[pid] = 0;
  });
  return {
    turnOrder: [...playerIds],
    turnIndex: 0,
    phase: 'roll',
    dice1: 1,
    dice2: 1,
    diceSeq: 0,
    consecutiveDoubles: 0,
    rolledDouble: false,
    positions,
    cash,
    jailTurns,
    jailFreeCards,
    bankruptIds: [],
    properties: {},
    activeOfferTile: null,
    activeCard: null,
    lastNote: 'Game dimulai! Tiap pemain dapat 15.000.',
    noteSeq: 1,
    winnerId: null,
    winnerName: null,
  };
}

function advanceActiveTurnIndex(m: MonopolyState): number {
  const total = m.turnOrder.length;
  for (let step = 1; step <= total; step++) {
    const idx = (m.turnIndex + step) % total;
    const pid = m.turnOrder[idx];
    if (!m.bankruptIds.includes(pid)) return idx;
  }
  return m.turnIndex;
}

function applyBankruptcyIfNeeded(
  m: MonopolyState,
  seats: RoomDoc['seats'],
  playerId: string,
  creditorId?: string
): { state: MonopolyState; noteAdd: string; winnerId: string | null; winnerName: string | null } {
  if ((m.cash[playerId] ?? 0) >= 0) {
    return { state: m, noteAdd: '', winnerId: null, winnerName: null };
  }
  const deficit = m.cash[playerId] ?? 0;
  const cash = { ...m.cash, [playerId]: 0 };
  if (creditorId) {
    cash[creditorId] = Math.max(0, (cash[creditorId] ?? 0) + deficit);
  }
  const bankruptIds = m.bankruptIds.includes(playerId)
    ? m.bankruptIds
    : [...m.bankruptIds, playerId];

  // Return properties to bank
  const properties: Record<string, MonopolyPropertyState> = {};
  for (const [k, v] of Object.entries(m.properties)) {
    if (v.ownerId !== playerId) properties[k] = v;
  }

  const remaining = m.turnOrder.filter((pid) => !bankruptIds.includes(pid));
  const pname = seats[playerId]?.name ?? 'Pemain';
  if (remaining.length === 1) {
    const winnerId = remaining[0];
    const winnerName = seats[winnerId]?.name ?? 'Pemenang';
    return {
      state: { ...m, cash, bankruptIds, properties, phase: 'finished', winnerId, winnerName },
      noteAdd: ` · ${pname} BANGKRUT! ${winnerName} MENANG!`,
      winnerId,
      winnerName,
    };
  }
  return {
    state: { ...m, cash, bankruptIds, properties },
    noteAdd: ` · ${pname} BANGKRUT! Properti kembali ke bank.`,
    winnerId: null,
    winnerName: null,
  };
}

function resolveLandingTile(
  m: MonopolyState,
  seats: RoomDoc['seats'],
  playerId: string,
  tileIdx: number,
  passedStart: boolean
): MonopolyState {
  const tile = MONOPOLY_TILES[tileIdx];
  const cash = { ...m.cash };
  const jailTurns = { ...m.jailTurns };
  const positions = { ...m.positions, [playerId]: tileIdx };
  const name = seats[playerId]?.name ?? 'Pemain';
  let note = `${name} mendarat di ${tile.name}`;

  if (passedStart) {
    cash[playerId] = (cash[playerId] ?? 0) + MONOPOLY_PASS_START;
    note += ` (+${MONOPOLY_PASS_START.toLocaleString('id-ID')} lewat START!)`;
  }

  let next: MonopolyState = { ...m, cash, positions, jailTurns };

  if (tile.type === 'start') {
    return { ...next, phase: 'end_turn', lastNote: note, noteSeq: m.noteSeq + 1 };
  }
  if (tile.type === 'free_parking' || tile.type === 'jail') {
    return { ...next, phase: 'end_turn', lastNote: `${name} santai di ${tile.name}.`, noteSeq: m.noteSeq + 1 };
  }
  if (tile.type === 'go_to_jail') {
    positions[playerId] = 10;
    jailTurns[playerId] = 1;
    return {
      ...next,
      positions,
      jailTurns,
      rolledDouble: false,
      consecutiveDoubles: 0,
      phase: 'end_turn',
      lastNote: `${name} masuk penjara!`,
      noteSeq: m.noteSeq + 1,
    };
  }
  if (tile.type === 'tax') {
    const tax = tile.taxAmount ?? 1000;
    cash[playerId] = (cash[playerId] ?? 0) - tax;
    next = { ...next, cash };
    const bRes = applyBankruptcyIfNeeded(next, seats, playerId);
    return {
      ...bRes.state,
      phase: bRes.winnerId ? 'finished' : 'end_turn',
      lastNote: `${name} bayar ${tile.name} ${tax.toLocaleString('id-ID')}${bRes.noteAdd}`,
      noteSeq: m.noteSeq + 1,
    };
  }
  if (tile.type === 'chance' || tile.type === 'chest') {
    const pool = tile.type === 'chance' ? CHANCE_CARDS : CHEST_CARDS;
    const card = pool[randomInt(pool.length)];
    return {
      ...next,
      activeCard: card,
      phase: 'card_reveal',
      lastNote: `${name} ambil kartu ${tile.name}: ${card.title}!`,
      noteSeq: m.noteSeq + 1,
    };
  }

  // Buyable property (city, station, utility)
  const prop = m.properties[String(tileIdx)];
  if (!prop) {
    return {
      ...next,
      activeOfferTile: tileIdx,
      phase: 'buy_offer',
      lastNote: `${note} — bisa dibeli seharga ${(tile.price ?? 0).toLocaleString('id-ID')}!`,
      noteSeq: m.noteSeq + 1,
    };
  }
  if (prop.ownerId === playerId) {
    return {
      ...next,
      phase: 'end_turn',
      lastNote: `${name} mampir di properti sendiri (${tile.name}).`,
      noteSeq: m.noteSeq + 1,
    };
  }

  // Pay automatic rent to owner!
  const rent = calculateTileRent(tile, m.properties);
  const ownerName = seats[prop.ownerId]?.name ?? 'pemilik';
  cash[playerId] = (cash[playerId] ?? 0) - rent;
  cash[prop.ownerId] = (cash[prop.ownerId] ?? 0) + rent;
  next = { ...next, cash };
  const bRes = applyBankruptcyIfNeeded(next, seats, playerId, prop.ownerId);

  return {
    ...bRes.state,
    phase: bRes.winnerId ? 'finished' : 'end_turn',
    lastNote: `${name} bayar sewa ${rent.toLocaleString('id-ID')} ke ${ownerName} (${tile.name})${bRes.noteAdd}`,
    noteSeq: m.noteSeq + 1,
  };
}

export async function startMonopolyMatch(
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
        monopoly: createInitialMonopolyState(data.playerIds),
        winnerId: null,
        winnerName: null,
        pot: data.bet * data.playerIds.length,
        updatedAt: serverTimestamp(),
      });
      return { ok: true };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function rollMonopolyDice(roomId: string, playerId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      const m = room.monopoly;
      if (!m || room.status !== 'playing') return;
      if (m.turnOrder[m.turnIndex] !== playerId) return;
      if (m.phase !== 'roll' && m.phase !== 'jail_choice') return;

      const d1 = randomInt(6) + 1;
      const d2 = randomInt(6) + 1;
      const isDouble = d1 === d2;
      const sum = d1 + d2;
      const name = room.seats[playerId]?.name ?? 'Pemain';

      // In jail handling
      if ((m.jailTurns[playerId] ?? 0) > 0) {
        if (isDouble) {
          const base: MonopolyState = {
            ...m,
            dice1: d1,
            dice2: d2,
            diceSeq: m.diceSeq + 1,
            rolledDouble: false,
            consecutiveDoubles: 0,
            jailTurns: { ...m.jailTurns, [playerId]: 0 },
          };
          const newPos = ((m.positions[playerId] ?? 10) + sum) % 40;
          const next = resolveLandingTile(base, room.seats, playerId, newPos, false);
          tx.update(roomRef, {
            monopoly: { ...next, lastNote: `${name} dadu kembar! Bebas dari penjara! ${next.lastNote}` },
            status: next.winnerId ? 'finished' : 'playing',
            winnerId: next.winnerId,
            winnerName: next.winnerName,
            updatedAt: serverTimestamp(),
          });
          return;
        }
        const turns = (m.jailTurns[playerId] ?? 1) + 1;
        if (turns > 3) {
          // Forced bail 500 on 3rd failed roll!
          const cash = { ...m.cash, [playerId]: (m.cash[playerId] ?? 0) - MONOPOLY_JAIL_BAIL };
          const base: MonopolyState = {
            ...m,
            cash,
            dice1: d1,
            dice2: d2,
            diceSeq: m.diceSeq + 1,
            rolledDouble: false,
            jailTurns: { ...m.jailTurns, [playerId]: 0 },
          };
          const bRes = applyBankruptcyIfNeeded(base, room.seats, playerId);
          if (bRes.winnerId) {
            tx.update(roomRef, {
              monopoly: { ...bRes.state, lastNote: `${name} gagal bayar tebusan penjara!${bRes.noteAdd}` },
              status: 'finished',
              winnerId: bRes.winnerId,
              winnerName: bRes.winnerName,
              updatedAt: serverTimestamp(),
            });
            return;
          }
          const newPos = (10 + sum) % 40;
          const next = resolveLandingTile(bRes.state, room.seats, playerId, newPos, false);
          tx.update(roomRef, {
            monopoly: { ...next, lastNote: `${name} bayar tebusan 500 & jalan ${sum}!` },
            status: next.winnerId ? 'finished' : 'playing',
            winnerId: next.winnerId,
            winnerName: next.winnerName,
            updatedAt: serverTimestamp(),
          });
          return;
        }
        tx.update(roomRef, {
          monopoly: {
            ...m,
            dice1: d1,
            dice2: d2,
            diceSeq: m.diceSeq + 1,
            rolledDouble: false,
            jailTurns: { ...m.jailTurns, [playerId]: turns },
            phase: 'end_turn',
            lastNote: `${name} lempar ${d1}+${d2} (belum kembar). Masih di penjara (${turns - 1}/3).`,
            noteSeq: m.noteSeq + 1,
          },
          updatedAt: serverTimestamp(),
        });
        return;
      }

      // 3 consecutive doubles => straight to jail!
      const nextDoubles = isDouble ? m.consecutiveDoubles + 1 : 0;
      if (nextDoubles >= 3) {
        tx.update(roomRef, {
          monopoly: {
            ...m,
            dice1: d1,
            dice2: d2,
            diceSeq: m.diceSeq + 1,
            consecutiveDoubles: 0,
            rolledDouble: false,
            positions: { ...m.positions, [playerId]: 10 },
            jailTurns: { ...m.jailTurns, [playerId]: 1 },
            phase: 'end_turn',
            lastNote: `${name} dadu kembar 3x! Langsung masuk penjara!`,
            noteSeq: m.noteSeq + 1,
          },
          updatedAt: serverTimestamp(),
        });
        return;
      }

      const oldPos = m.positions[playerId] ?? 0;
      const newPos = (oldPos + sum) % 40;
      const passedStart = oldPos + sum >= 40;

      const base: MonopolyState = {
        ...m,
        dice1: d1,
        dice2: d2,
        diceSeq: m.diceSeq + 1,
        consecutiveDoubles: nextDoubles,
        rolledDouble: isDouble,
      };
      const next = resolveLandingTile(base, room.seats, playerId, newPos, passedStart);

      tx.update(roomRef, {
        monopoly: next,
        status: next.winnerId ? 'finished' : 'playing',
        winnerId: next.winnerId,
        winnerName: next.winnerName,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function payJailBail(roomId: string, playerId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      const m = room.monopoly;
      if (!m || m.turnOrder[m.turnIndex] !== playerId) return;
      if ((m.jailTurns[playerId] ?? 0) <= 0) return;

      const useCard = (m.jailFreeCards[playerId] ?? 0) > 0;
      const name = room.seats[playerId]?.name ?? 'Pemain';

      if (useCard) {
        tx.update(roomRef, {
          monopoly: {
            ...m,
            jailFreeCards: { ...m.jailFreeCards, [playerId]: (m.jailFreeCards[playerId] ?? 1) - 1 },
            jailTurns: { ...m.jailTurns, [playerId]: 0 },
            phase: 'roll',
            lastNote: `${name} pakai Kartu Bebas Penjara! Silakan lempar dadu.`,
            noteSeq: m.noteSeq + 1,
          },
          updatedAt: serverTimestamp(),
        });
        return;
      }

      if ((m.cash[playerId] ?? 0) < MONOPOLY_JAIL_BAIL) return;
      tx.update(roomRef, {
        monopoly: {
          ...m,
          cash: { ...m.cash, [playerId]: (m.cash[playerId] ?? 0) - MONOPOLY_JAIL_BAIL },
          jailTurns: { ...m.jailTurns, [playerId]: 0 },
          phase: 'roll',
          lastNote: `${name} bayar 500 & keluar dari penjara!`,
          noteSeq: m.noteSeq + 1,
        },
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function buyOfferedProperty(roomId: string, playerId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      const m = room.monopoly;
      if (!m || m.phase !== 'buy_offer' || m.activeOfferTile === null) return;
      if (m.turnOrder[m.turnIndex] !== playerId) return;

      const tile = MONOPOLY_TILES[m.activeOfferTile];
      const price = tile.price ?? 0;
      if ((m.cash[playerId] ?? 0) < price) return;
      const name = room.seats[playerId]?.name ?? 'Pemain';

      tx.update(roomRef, {
        monopoly: {
          ...m,
          cash: { ...m.cash, [playerId]: (m.cash[playerId] ?? 0) - price },
          properties: {
            ...m.properties,
            [String(tile.index)]: { ownerId: playerId, houses: 0 },
          },
          activeOfferTile: null,
          phase: 'end_turn',
          lastNote: `${name} membeli ${tile.name} seharga ${price.toLocaleString('id-ID')}!`,
          noteSeq: m.noteSeq + 1,
        },
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function skipBuyProperty(roomId: string, playerId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      const m = room.monopoly;
      if (!m || m.turnOrder[m.turnIndex] !== playerId) return;
      tx.update(roomRef, {
        monopoly: {
          ...m,
          activeOfferTile: null,
          phase: 'end_turn',
        },
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function applyMonopolyCard(roomId: string, playerId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      const m = room.monopoly;
      if (!m || m.phase !== 'card_reveal' || !m.activeCard) return;
      if (m.turnOrder[m.turnIndex] !== playerId) return;

      const card = m.activeCard;
      const name = room.seats[playerId]?.name ?? 'Pemain';
      const cash = { ...m.cash };
      let next: MonopolyState = { ...m, activeCard: null };

      if (card.effect === 'gain') {
        cash[playerId] = (cash[playerId] ?? 0) + (card.amount ?? 0);
        next = { ...next, cash, phase: 'end_turn', lastNote: `${name} dapat ${(card.amount ?? 0).toLocaleString('id-ID')} dari kartu!` };
      } else if (card.effect === 'pay') {
        cash[playerId] = (cash[playerId] ?? 0) - (card.amount ?? 0);
        next = { ...next, cash };
        const bRes = applyBankruptcyIfNeeded(next, room.seats, playerId);
        next = {
          ...bRes.state,
          phase: bRes.winnerId ? 'finished' : 'end_turn',
          lastNote: `${name} bayar ${(card.amount ?? 0).toLocaleString('id-ID')} (${card.title})${bRes.noteAdd}`,
        };
      } else if (card.effect === 'jail') {
        next = {
          ...next,
          positions: { ...next.positions, [playerId]: 10 },
          jailTurns: { ...next.jailTurns, [playerId]: 1 },
          rolledDouble: false,
          consecutiveDoubles: 0,
          phase: 'end_turn',
          lastNote: `${name} masuk penjara karena kartu!`,
        };
      } else if (card.effect === 'jail_free') {
        next = {
          ...next,
          jailFreeCards: { ...next.jailFreeCards, [playerId]: (next.jailFreeCards[playerId] ?? 0) + 1 },
          phase: 'end_turn',
          lastNote: `${name} simpan Kartu Bebas Penjara!`,
        };
      } else if (card.effect === 'move') {
        const target = card.targetTile ?? 0;
        const passed = target === 0 || target < (next.positions[playerId] ?? 0);
        next = resolveLandingTile(next, room.seats, playerId, target, passed);
      }

      tx.update(roomRef, {
        monopoly: { ...next, noteSeq: m.noteSeq + 1 },
        status: next.winnerId ? 'finished' : 'playing',
        winnerId: next.winnerId,
        winnerName: next.winnerName,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function buildHouse(
  roomId: string,
  playerId: string,
  tileIndex: number
): Promise<boolean> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return false;
      const room = snap.data() as RoomDoc;
      const m = room.monopoly;
      if (!m || m.turnOrder[m.turnIndex] !== playerId) return false;
      const tile = MONOPOLY_TILES[tileIndex];
      const prop = m.properties[String(tileIndex)];
      if (!tile || !tile.group || !tile.houseCost || !prop || prop.ownerId !== playerId) return false;
      if (!hasFullColorGroup(playerId, tile.group, m.properties)) return false;
      if (prop.houses >= 5) return false;
      if ((m.cash[playerId] ?? 0) < tile.houseCost) return false;

      const name = room.seats[playerId]?.name ?? 'Pemain';
      const nextHouses = prop.houses + 1;
      tx.update(roomRef, {
        monopoly: {
          ...m,
          cash: { ...m.cash, [playerId]: (m.cash[playerId] ?? 0) - tile.houseCost },
          properties: {
            ...m.properties,
            [String(tileIndex)]: { ...prop, houses: nextHouses },
          },
          lastNote: `${name} bangun ${nextHouses === 5 ? 'HOTEL' : `Rumah ke-${nextHouses}`} di ${tile.name}!`,
          noteSeq: m.noteSeq + 1,
        },
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function endMonopolyTurn(roomId: string, playerId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      const m = room.monopoly;
      if (!m || m.turnOrder[m.turnIndex] !== playerId || m.phase !== 'end_turn') return;

      if (m.rolledDouble && (m.jailTurns[playerId] ?? 0) === 0 && !m.bankruptIds.includes(playerId)) {
        const name = room.seats[playerId]?.name ?? 'Pemain';
        tx.update(roomRef, {
          monopoly: {
            ...m,
            phase: 'roll',
            rolledDouble: false,
            lastNote: `${name} dadu kembar! Lempar lagi!`,
            noteSeq: m.noteSeq + 1,
          },
          updatedAt: serverTimestamp(),
        });
        return;
      }

      const nextIdx = advanceActiveTurnIndex(m);
      const nextPid = m.turnOrder[nextIdx];
      const nextName = room.seats[nextPid]?.name ?? 'Pemain';
      const inJail = (m.jailTurns[nextPid] ?? 0) > 0;

      tx.update(roomRef, {
        monopoly: {
          ...m,
          turnIndex: nextIdx,
          consecutiveDoubles: 0,
          rolledDouble: false,
          phase: inJail ? 'jail_choice' : 'roll',
          lastNote: inJail ? `${nextName} di penjara! Pilih keluar atau lempar kembar.` : `Giliran ${nextName}!`,
          noteSeq: m.noteSeq + 1,
        },
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export function getBuildableTiles(m: MonopolyState, playerId: string): number[] {
  const out: number[] = [];
  for (const [group, tiles] of Object.entries(COLOR_GROUP_TILES)) {
    if (!hasFullColorGroup(playerId, group, m.properties)) continue;
    for (const t of tiles) {
      const prop = m.properties[String(t)];
      const tile = MONOPOLY_TILES[t];
      if (prop && prop.houses < 5 && tile.houseCost && (m.cash[playerId] ?? 0) >= tile.houseCost) {
        out.push(t);
      }
    }
  }
  return out;
}
