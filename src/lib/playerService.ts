import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Gender, PlayerDoc, PlayerProfile, TransferDoc } from '../types/game';
import { db, handleFirestoreError, OperationType } from './firebase';
import { getDefaultAvatarId } from './avatarCatalog';
import { WELCOME_BONUS } from './storage';

export const MIN_TRANSFER_AMOUNT = 10;
export const ONLINE_STALE_MS = 90_000; // 90s grace for 30s heartbeat

function makeTransferId(): string {
  const arr = new Uint8Array(8);
  crypto.getRandomValues(arr);
  const hex = Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `tr_${Date.now().toString(36)}_${hex}`;
}

export function isPlayerEffectivelyOnline(p: PlayerDoc): boolean {
  return p.online === true && Date.now() - p.lastActive < ONLINE_STALE_MS;
}

export function isOwnerAccount(p: { isOwner?: boolean; name?: string }): boolean {
  return Boolean(p.isOwner) || (p.name?.trim().toLowerCase() === 'faiz');
}

export function sanitizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 16);
}

export function generateDefaultUsername(name: string, playerId: string): string {
  const base = sanitizeUsername(name).slice(0, 11) || 'player';
  const suffix = playerId.replace(/[^a-z0-9]/gi, '').slice(-4).toLowerCase() || '01';
  const candidate = `${base}_${suffix}`;
  return candidate.length >= 3 ? candidate.slice(0, 16) : `mv_${suffix}`;
}

export async function isUsernameTaken(
  username: string,
  excludePlayerId?: string
): Promise<boolean> {
  const clean = sanitizeUsername(username);
  if (clean.length < 3) return true;
  try {
    const q = query(collection(db, 'players'), where('username', '==', clean), limit(3));
    const snap = await getDocs(q);
    return snap.docs.some((d) => d.id !== excludePlayerId);
  } catch {
    return false;
  }
}

export async function upsertPlayerOnLogin(profile: PlayerProfile): Promise<PlayerDoc | null> {
  const playerRef = doc(db, 'players', profile.id);
  const now = Date.now();
  const safeAvatarId = profile.avatarId || getDefaultAvatarId(profile.gender);
  const preferredUsername =
    profile.username && sanitizeUsername(profile.username).length >= 3
      ? sanitizeUsername(profile.username)
      : generateDefaultUsername(profile.name, profile.id);

  try {
    const snap = await getDoc(playerRef);
    if (!snap.exists()) {
      const taken = await isUsernameTaken(preferredUsername, profile.id);
      const finalUsername = taken ? generateDefaultUsername(profile.name, profile.id) : preferredUsername;
      const payload: PlayerDoc = {
        id: profile.id,
        name: profile.name.slice(0, 24),
        username: finalUsername,
        gender: profile.gender,
        avatarId: safeAvatarId,
        avatarColor: profile.avatarColor,
        coins: Math.max(0, Math.floor(profile.coins ?? WELCOME_BONUS)),
        highestCoins: Math.max(
          0,
          Math.floor(profile.highestCoins ?? profile.coins ?? WELCOME_BONUS)
        ),
        gamesPlayed: Math.max(0, Math.floor(profile.gamesPlayed ?? 0)),
        gamesWon: Math.max(0, Math.floor(profile.gamesWon ?? 0)),
        isOwner: profile.isOwner,
        online: true,
        lastActive: now,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(playerRef, payload);
      return payload;
    }

    const existing = snap.data() as PlayerDoc;
    const nextHighest = Math.max(existing.highestCoins ?? 0, existing.coins ?? 0);
    const nextUsername =
      existing.username && existing.username.length >= 3
        ? existing.username
        : preferredUsername;

    await updateDoc(playerRef, {
      online: true,
      lastActive: now,
      username: nextUsername,
      avatarId: profile.avatarId ? profile.avatarId : existing.avatarId || safeAvatarId,
      avatarColor: profile.avatarColor || existing.avatarColor,
      highestCoins: nextHighest,
      updatedAt: serverTimestamp(),
    });
    return {
      ...existing,
      username: nextUsername,
      online: true,
      lastActive: now,
      highestCoins: nextHighest,
    };
  } catch (error) {
    console.warn('Gagal sinkron data pemain ke Firestore:', error);
    return null;
  }
}

export function subscribeToMyPlayer(
  playerId: string,
  onData: (player: PlayerDoc) => void
): () => void {
  const playerRef = doc(db, 'players', playerId);
  return onSnapshot(
    playerRef,
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as PlayerDoc);
      }
    },
    (error) => {
      console.warn('Player listener error:', error);
    }
  );
}

export async function updatePlayerProfileInFirestore(
  playerId: string,
  updates: {
    name: string;
    username?: string;
    gender: Gender;
    avatarId: string;
    avatarColor: string;
  }
): Promise<void> {
  const playerRef = doc(db, 'players', playerId);
  const cleanUser = updates.username ? sanitizeUsername(updates.username) : '';
  try {
    await updateDoc(playerRef, {
      name: updates.name.trim().slice(0, 24),
      ...(cleanUser.length >= 3 ? { username: cleanUser } : {}),
      gender: updates.gender,
      avatarId: updates.avatarId,
      avatarColor: updates.avatarColor,
      online: true,
      lastActive: Date.now(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `players/${playerId}`);
  }
}

export async function updatePlayerAvatarOnly(
  playerId: string,
  avatarId: string,
  avatarColor: string
): Promise<void> {
  const playerRef = doc(db, 'players', playerId);
  try {
    await updateDoc(playerRef, {
      avatarId,
      avatarColor,
      online: true,
      lastActive: Date.now(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Gagal simpan avatar baru:', error);
  }
}

export async function adjustPlayerCoinsAndStats(params: {
  playerId: string;
  deltaCoins?: number;
  isOwner?: boolean;
  incrementPlayed?: boolean;
  incrementWon?: boolean;
}): Promise<PlayerDoc | null> {
  const playerRef = doc(db, 'players', params.playerId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(playerRef);
      if (!snap.exists()) return null;
      const data = snap.data() as PlayerDoc;
      const delta = params.deltaCoins ? Math.floor(params.deltaCoins) : 0;
      const nextCoins =
        params.isOwner || data.isOwner ? data.coins : Math.max(0, data.coins + delta);
      const nextHighest = Math.max(data.highestCoins ?? 0, nextCoins);
      const nextPlayed = (data.gamesPlayed ?? 0) + (params.incrementPlayed ? 1 : 0);
      const nextWon = (data.gamesWon ?? 0) + (params.incrementWon ? 1 : 0);

      tx.update(playerRef, {
        coins: nextCoins,
        highestCoins: nextHighest,
        gamesPlayed: nextPlayed,
        gamesWon: nextWon,
        lastActive: Date.now(),
        updatedAt: serverTimestamp(),
      });

      return {
        ...data,
        coins: nextCoins,
        highestCoins: nextHighest,
        gamesPlayed: nextPlayed,
        gamesWon: nextWon,
      };
    });
  } catch (error) {
    console.warn('Gagal update coin/statistik di Firestore:', error);
    return null;
  }
}

export async function sendPlayerHeartbeat(playerId: string, online: boolean): Promise<void> {
  const playerRef = doc(db, 'players', playerId);
  try {
    await updateDoc(playerRef, {
      online,
      lastActive: Date.now(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // ignore background heartbeat errors
  }
}

export async function searchPlayersByName(
  term: string,
  excludePlayerId: string
): Promise<PlayerDoc[]> {
  const clean = term.trim().toLowerCase().replace(/^@+/, '');
  try {
    const q = query(collection(db, 'players'), limit(150));
    const snap = await getDocs(q);
    const list = snap.docs
      .map((d) => d.data() as PlayerDoc)
      .filter((p) => p.id !== excludePlayerId);

    const filtered = clean
      ? list.filter(
          (p) =>
            p.name.toLowerCase().includes(clean) ||
            (p.username ?? '').toLowerCase().includes(clean)
        )
      : list;

    return filtered
      .sort((a, b) => {
        const aExact =
          clean &&
          ((a.username ?? '').toLowerCase().startsWith(clean) ||
            a.name.toLowerCase().startsWith(clean))
            ? 0
            : 1;
        const bExact =
          clean &&
          ((b.username ?? '').toLowerCase().startsWith(clean) ||
            b.name.toLowerCase().startsWith(clean))
            ? 0
            : 1;
        if (aExact !== bExact) return aExact - bExact;
        return (b.lastActive ?? 0) - (a.lastActive ?? 0);
      })
      .slice(0, 30);
  } catch (error) {
    console.warn('Gagal mencari pemain:', error);
    return [];
  }
}

export async function executeOwnerGiftToAll(params: {
  fromProfile: PlayerProfile;
  amount: number;
}): Promise<{ ok: true; count: number } | { ok: false; error: string }> {
  if (!params.fromProfile.isOwner) {
    return { ok: false, error: 'Fitur kirim ke semua pemain khusus Owner.' };
  }
  const amount = Math.floor(params.amount);
  if (!Number.isFinite(amount) || amount < MIN_TRANSFER_AMOUNT) {
    return { ok: false, error: `Jumlah minimal transfer ${MIN_TRANSFER_AMOUNT} coin.` };
  }
  try {
    const snap = await getDocs(query(collection(db, 'players'), limit(150)));
    const targets = snap.docs
      .map((d) => d.data() as PlayerDoc)
      .filter((p) => p.id !== params.fromProfile.id && !isOwnerAccount(p));

    if (targets.length === 0) {
      return { ok: false, error: 'Belum ada pemain lain yang terdaftar.' };
    }

    let sentCount = 0;
    for (const target of targets) {
      const res = await executeCoinTransfer({
        fromProfile: params.fromProfile,
        toPlayerId: target.id,
        amount,
      });
      if (res.ok) sentCount += 1;
    }
    return { ok: true, count: sentCount };
  } catch (err) {
    console.warn('Gagal kirim massal:', err);
    return { ok: false, error: 'Gagal mengirim coin ke semua pemain.' };
  }
}

export async function executeCoinTransfer(params: {
  fromProfile: PlayerProfile;
  toPlayerId: string;
  amount: number;
}): Promise<{ ok: true; transfer: TransferDoc } | { ok: false; error: string }> {
  const amount = Math.floor(params.amount);
  if (!Number.isFinite(amount) || amount < MIN_TRANSFER_AMOUNT) {
    return { ok: false, error: `Jumlah minimal transfer ${MIN_TRANSFER_AMOUNT} coin.` };
  }
  if (amount > 1_000_000) {
    return { ok: false, error: 'Maksimal 1.000.000 coin per sekali transfer.' };
  }
  if (params.fromProfile.id === params.toPlayerId) {
    return { ok: false, error: 'Tidak bisa transfer coin ke diri sendiri!' };
  }

  const fromRef = doc(db, 'players', params.fromProfile.id);
  const toRef = doc(db, 'players', params.toPlayerId);
  const transferId = makeTransferId();
  const transferRef = doc(db, 'transfers', transferId);
  const now = Date.now();

  try {
    return await runTransaction(db, async (tx) => {
      const [fromSnap, toSnap] = await Promise.all([tx.get(fromRef), tx.get(toRef)]);
      if (!fromSnap.exists()) {
        return { ok: false as const, error: 'Data pengirim belum tersinkron. Coba lagi sebentar.' };
      }
      if (!toSnap.exists()) {
        return { ok: false as const, error: 'Pemain tujuan tidak ditemukan.' };
      }

      const fromDoc = fromSnap.data() as PlayerDoc;
      const toDoc = toSnap.data() as PlayerDoc;
      const senderIsOwner = Boolean(fromDoc.isOwner) && params.fromProfile.isOwner;

      if (!senderIsOwner && fromDoc.coins < amount) {
        return {
          ok: false as const,
          error: `Saldo coin kamu kurang! Saldo saat ini ${fromDoc.coins.toLocaleString('id-ID')} coin.`,
        };
      }

      // Owner Faiz has unlimited coins — never deduct sender balance!
      if (!senderIsOwner) {
        tx.update(fromRef, {
          coins: fromDoc.coins - amount,
          lastActive: now,
          updatedAt: serverTimestamp(),
        });
      }

      const nextToCoins = toDoc.coins + amount;
      const nextToHighest = Math.max(toDoc.highestCoins ?? 0, nextToCoins);
      tx.update(toRef, {
        coins: nextToCoins,
        highestCoins: nextToHighest,
        updatedAt: serverTimestamp(),
      });

      const transferPayload: TransferDoc = {
        id: transferId,
        fromId: fromDoc.id,
        fromName: fromDoc.name,
        fromAvatarId: fromDoc.avatarId || getDefaultAvatarId(fromDoc.gender),
        fromAvatarColor: fromDoc.avatarColor,
        fromGender: fromDoc.gender,
        fromIsOwner: senderIsOwner,
        toId: toDoc.id,
        toName: toDoc.name,
        toAvatarId: toDoc.avatarId || getDefaultAvatarId(toDoc.gender),
        toAvatarColor: toDoc.avatarColor,
        toGender: toDoc.gender,
        amount,
        createdAtMs: now,
        createdAt: serverTimestamp(),
      };
      tx.set(transferRef, transferPayload);

      return { ok: true as const, transfer: transferPayload };
    });
  } catch (error) {
    console.warn('Transfer gagal:', error);
    return { ok: false, error: 'Transfer gagal diproses. Pastikan koneksi stabil lalu coba lagi.' };
  }
}

export function subscribeToIncomingTransfers(
  playerId: string,
  onData: (transfers: TransferDoc[]) => void
): () => void {
  const q = query(
    collection(db, 'transfers'),
    where('toId', '==', playerId),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as TransferDoc)
        .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      onData(list);
    },
    (error) => {
      console.warn('Incoming transfer listener error:', error);
    }
  );
}

export function subscribeToOutgoingTransfers(
  playerId: string,
  onData: (transfers: TransferDoc[]) => void
): () => void {
  const q = query(
    collection(db, 'transfers'),
    where('fromId', '==', playerId),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as TransferDoc)
        .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      onData(list);
    },
    (error) => {
      console.warn('Outgoing transfer listener error:', error);
    }
  );
}

export function subscribeToLeaderboardPlayers(
  onData: (players: PlayerDoc[]) => void
): () => void {
  const q = query(collection(db, 'players'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      // Strictly exclude Owner Faiz from ALL leaderboard tabs!
      const list = snap.docs
        .map((d) => d.data() as PlayerDoc)
        .filter((p) => !isOwnerAccount(p));
      onData(list);
    },
    (error) => {
      console.warn('Leaderboard listener error:', error);
    }
  );
}

export function formatRelativeTime(timestampMs: number): string {
  if (!timestampMs) return 'Belum tercatat';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestampMs) / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay} hari lalu`;
  return new Date(timestampMs).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
