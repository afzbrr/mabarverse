import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { GarticState, GarticStrokeDoc, RoomDoc } from '../types/game';
import { db, handleFirestoreError, OperationType } from './firebase';
import { normalizeGuess, pickThreeWords } from './garticWords';

export const GARTIC_TURN_MS = 80_000;
export const GARTIC_MAX_ROUNDS = 3;

export function createInitialGarticState(playerIds: string[]): GarticState {
  const scores: Record<string, number> = {};
  playerIds.forEach((pid) => {
    scores[pid] = 0;
  });
  return {
    turnOrder: [...playerIds],
    round: 1,
    maxRounds: GARTIC_MAX_ROUNDS,
    drawerIndex: 0,
    phase: 'choosing',
    roundKey: `r1_d0_${Date.now().toString(36)}`,
    wordOptions: pickThreeWords(),
    wordLength: 0,
    wordSpaces: [],
    hintChars: {},
    revealedWord: null,
    turnEndsAt: Date.now() + 25_000,
    guessedIds: [],
    scores,
    lastNote: 'Pelukis sedang memilih kata rahasia...',
    clearSeq: 0,
    undoGroupIds: [],
    winnerId: null,
    winnerName: null,
  };
}

export async function startGarticMatch(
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
        gartic: createInitialGarticState(data.playerIds),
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

export async function chooseGarticWord(
  roomId: string,
  playerId: string,
  word: string
): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  const secretRef = doc(db, 'rooms', roomId, 'garticSecret', 'current');

  try {
    const clean = word.trim();
    const spaces: number[] = [];
    for (let i = 0; i < clean.length; i++) {
      if (clean[i] === ' ') spaces.push(i);
    }

    const batch = writeBatch(db);
    const snap = await getDoc(roomRef);
    if (!snap.exists()) return;
    const room = snap.data() as RoomDoc;
    const g = room.gartic;
    if (!g || g.phase !== 'choosing') return;
    if (g.turnOrder[g.drawerIndex] !== playerId) return;

    const drawerName = room.seats[playerId]?.name ?? 'Pelukis';

    batch.set(secretRef, {
      word: clean,
      roundKey: g.roundKey,
      updatedAt: serverTimestamp(),
    });
    batch.update(roomRef, {
      gartic: {
        ...g,
        phase: 'drawing',
        wordOptions: [],
        wordLength: clean.length,
        wordSpaces: spaces,
        hintChars: {},
        revealedWord: null,
        turnEndsAt: Date.now() + GARTIC_TURN_MS,
        guessedIds: [],
        lastNote: `${drawerName} mulai menggambar! Tebak sekarang!`,
      },
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rooms/${roomId}`);
  }
}

export function subscribeToGarticStrokes(
  roomId: string,
  roundKey: string,
  onData: (strokes: GarticStrokeDoc[]) => void
): () => void {
  const ref = collection(db, 'rooms', roomId, 'garticStrokes');
  const q = query(ref, orderBy('seq', 'asc'), limit(400));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as GarticStrokeDoc)
        .filter((s) => s.roundKey === roundKey);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, `rooms/${roomId}/garticStrokes`);
      } catch {
        // logged
      }
    }
  );
}

export async function pushGarticStroke(
  roomId: string,
  stroke: Omit<GarticStrokeDoc, 'createdAt'>
): Promise<void> {
  try {
    await setDoc(doc(db, 'rooms', roomId, 'garticStrokes', stroke.id), {
      ...stroke,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Gagal kirim goresan:', error);
  }
}

export async function undoGarticGroup(roomId: string, groupId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      if (!room.gartic) return;
      const existing = room.gartic.undoGroupIds || [];
      if (existing.includes(groupId)) return;
      tx.update(roomRef, {
        gartic: {
          ...room.gartic,
          undoGroupIds: [...existing.slice(-80), groupId],
        },
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    console.warn('Gagal undo:', error);
  }
}

export async function clearGarticCanvas(roomId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      if (!room.gartic) return;
      tx.update(roomRef, {
        gartic: {
          ...room.gartic,
          clearSeq: (room.gartic.clearSeq || 0) + 1,
          undoGroupIds: [],
        },
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    console.warn('Gagal hapus kanvas:', error);
  }
}

export async function revealGarticHintLetter(roomId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  const secretRef = doc(db, 'rooms', roomId, 'garticSecret', 'current');
  try {
    const secretSnap = await getDoc(secretRef);
    if (!secretSnap.exists()) return;
    const secretWord = String(secretSnap.data().word || '');
    if (!secretWord) return;

    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      const g = room.gartic;
      if (!g || g.phase !== 'drawing') return;

      const hintChars = { ...(g.hintChars || {}) };
      const candidates: number[] = [];
      for (let i = 0; i < secretWord.length; i++) {
        if (secretWord[i] !== ' ' && !hintChars[String(i)]) {
          candidates.push(i);
        }
      }
      // Keep at least half the letters hidden
      const nonSpaces = secretWord.replace(/\s+/g, '').length;
      if (candidates.length === 0 || Object.keys(hintChars).length >= Math.max(1, Math.floor(nonSpaces / 2))) {
        return;
      }
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      const pickIdx = candidates[arr[0] % candidates.length];
      hintChars[String(pickIdx)] = secretWord[pickIdx].toUpperCase();

      tx.update(roomRef, {
        gartic: { ...g, hintChars },
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    console.warn('Gagal buka petunjuk:', error);
  }
}

export async function submitGarticGuess(
  roomId: string,
  playerId: string,
  guessRaw: string
): Promise<'correct' | 'already' | 'wrong'> {
  const roomRef = doc(db, 'rooms', roomId);
  const secretRef = doc(db, 'rooms', roomId, 'garticSecret', 'current');
  const guess = normalizeGuess(guessRaw);
  if (!guess) return 'wrong';

  try {
    const secretSnap = await getDoc(secretRef);
    if (!secretSnap.exists()) return 'wrong';
    const secretWord = String(secretSnap.data().word || '');
    if (normalizeGuess(secretWord) !== guess) return 'wrong';

    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return 'wrong' as const;
      const room = snap.data() as RoomDoc;
      const g = room.gartic;
      if (!g || g.phase !== 'drawing') return 'wrong' as const;
      const drawerId = g.turnOrder[g.drawerIndex];
      if (playerId === drawerId) return 'already' as const;
      if (g.guessedIds.includes(playerId)) return 'already' as const;

      const timeLeftRatio = Math.max(0, Math.min(1, (g.turnEndsAt - Date.now()) / GARTIC_TURN_MS));
      const guessPoints = Math.round(150 + timeLeftRatio * 350);
      const drawerBonus = 75;

      const guessedIds = [...g.guessedIds, playerId];
      const scores = { ...g.scores };
      scores[playerId] = (scores[playerId] ?? 0) + guessPoints;
      scores[drawerId] = (scores[drawerId] ?? 0) + drawerBonus;

      const guesserName = room.seats[playerId]?.name ?? 'Pemain';
      const totalGuessers = Math.max(1, g.turnOrder.length - 1);
      const everyoneGuessed = guessedIds.length >= totalGuessers;

      tx.update(roomRef, {
        gartic: {
          ...g,
          guessedIds,
          scores,
          phase: everyoneGuessed ? 'reveal' : 'drawing',
          revealedWord: everyoneGuessed ? secretWord : null,
          turnEndsAt: everyoneGuessed ? Date.now() + 4500 : g.turnEndsAt,
          lastNote: `${guesserName} berhasil menebak! (+${guessPoints} poin)`,
        },
        updatedAt: serverTimestamp(),
      });
      return 'correct' as const;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function advanceGarticPhase(roomId: string): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  const secretRef = doc(db, 'rooms', roomId, 'garticSecret', 'current');
  try {
    const secretSnap = await getDoc(secretRef);
    const currentSecret = secretSnap.exists() ? String(secretSnap.data().word || '') : '';

    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as RoomDoc;
      const g = room.gartic;
      if (!g || room.status !== 'playing') return;
      if (Date.now() < g.turnEndsAt - 300) return;

      if (g.phase === 'choosing') {
        // Drawer took too long -> auto-skip to reveal/next
        const autoWord = g.wordOptions[0] ?? 'Kucing';
        tx.update(roomRef, {
          gartic: {
            ...g,
            phase: 'reveal',
            revealedWord: autoWord,
            turnEndsAt: Date.now() + 3500,
            lastNote: 'Waktu pilih habis! Lanjut giliran berikutnya.',
          },
          updatedAt: serverTimestamp(),
        });
        return;
      }

      if (g.phase === 'drawing') {
        tx.update(roomRef, {
          gartic: {
            ...g,
            phase: 'reveal',
            revealedWord: currentSecret || '—',
            turnEndsAt: Date.now() + 4500,
            lastNote: `Waktu habis! Katanya: ${currentSecret}`,
          },
          updatedAt: serverTimestamp(),
        });
        return;
      }

      if (g.phase === 'reveal') {
        let nextDrawer = g.drawerIndex + 1;
        let nextRound = g.round;
        if (nextDrawer >= g.turnOrder.length) {
          nextDrawer = 0;
          nextRound += 1;
        }
        if (nextRound > g.maxRounds) {
          // Finish game! Highest score wins
          let bestPid = g.turnOrder[0];
          let bestScore = -1;
          for (const pid of g.turnOrder) {
            const sc = g.scores[pid] ?? 0;
            if (sc > bestScore) {
              bestScore = sc;
              bestPid = pid;
            }
          }
          const winnerName = room.seats[bestPid]?.name ?? 'Juara';
          tx.update(roomRef, {
            status: 'finished',
            winnerId: bestPid,
            winnerName,
            gartic: {
              ...g,
              phase: 'finished',
              winnerId: bestPid,
              winnerName,
              lastNote: `${winnerName} JUARA GARTIC (${bestScore} poin)!`,
            },
            updatedAt: serverTimestamp(),
          });
          return;
        }

        const nextDrawerName = room.seats[g.turnOrder[nextDrawer]]?.name ?? 'Pelukis';
        tx.update(roomRef, {
          gartic: {
            ...g,
            round: nextRound,
            drawerIndex: nextDrawer,
            phase: 'choosing',
            roundKey: `r${nextRound}_d${nextDrawer}_${Date.now().toString(36)}`,
            wordOptions: pickThreeWords(),
            wordLength: 0,
            wordSpaces: [],
            hintChars: {},
            revealedWord: null,
            turnEndsAt: Date.now() + 25_000,
            guessedIds: [],
            clearSeq: (g.clearSeq || 0) + 1,
            undoGroupIds: [],
            lastNote: `Ronde ${nextRound}: ${nextDrawerName} memilih kata...`,
          },
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    console.warn('Advance gartic phase skipped:', error);
  }
}

export async function getGarticSecretWord(roomId: string): Promise<string> {
  try {
    const snap = await getDoc(doc(db, 'rooms', roomId, 'garticSecret', 'current'));
    return snap.exists() ? String(snap.data().word || '') : '';
  } catch {
    return '';
  }
}
