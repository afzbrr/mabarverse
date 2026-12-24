import { doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import {
  BotDifficulty,
  GameId,
  Gender,
  LudoColor,
  PlayerProfile,
  RoomDoc,
  RoomSeat,
  UnoCard,
  UnoColor,
  UnoHandDoc,
} from '../types/game';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  getGlobalTrackIndex,
  getValidPawnIndices,
  pickSeatColor,
  SAFE_TRACK_INDICES,
} from './ludo';
import { createRoom, moveLudoPawn, rollLudoDice, startLudoMatch } from './roomService';
import { rollSnakesDice, startSnakesMatch } from './snakesService';
import { canPlayUnoCard, UNO_COLORS } from './uno';
import {
  callUno,
  catchUnoForgetful,
  drawUnoCard,
  passUnoAfterDraw,
  playUnoCard,
  startUnoMatch,
} from './unoService';
import {
  applyMonopolyCard,
  buildHouse,
  buyOfferedProperty,
  endMonopolyTurn,
  getBuildableTiles,
  payJailBail,
  rollMonopolyDice,
  skipBuyProperty,
  startMonopolyMatch,
} from './monopolyService';
import { COLOR_GROUP_TILES, MONOPOLY_JAIL_BAIL, MONOPOLY_TILES } from './monopolyData';
import {
  chooseGarticWord,
  getGarticSecretWord,
  pushGarticStroke,
  startGarticMatch,
  submitGarticGuess,
} from './garticService';
import { GARTIC_WORDS } from './garticWords';
import { getBotDoodleForWord } from './botDoodles';

interface BotTemplate {
  name: string;
  gender: Gender;
  avatarId: string;
  avatarColor: string;
}

const BOT_ROSTER: BotTemplate[] = [
  { name: 'Bot Raka', gender: 'male', avatarId: 'cm1', avatarColor: '#0ea5e9' },
  { name: 'Bot Sasa', gender: 'female', avatarId: 'cf1', avatarColor: '#ec4899' },
  { name: 'Bot Bimo', gender: 'male', avatarId: 'cm5', avatarColor: '#10b981' },
  { name: 'Bot Nia', gender: 'female', avatarId: 'cf2', avatarColor: '#8b5cf6' },
  { name: 'Bot Dito', gender: 'male', avatarId: 'cm2', avatarColor: '#f97316' },
  { name: 'Bot Caca', gender: 'female', avatarId: 'cf3', avatarColor: '#f59e0b' },
  { name: 'Bot Leo', gender: 'male', avatarId: 'cm6', avatarColor: '#06b6d4' },
  { name: 'Bot Lulu', gender: 'female', avatarId: 'cf7', avatarColor: '#ec4899' },
];

const DIFF_STORAGE_PREFIX = 'mabar_bot_diff_';

export function isBotSeat(seat: RoomSeat | null | undefined, playerId?: string | null): boolean {
  if (seat?.isBot) return true;
  if (playerId && playerId.startsWith('bot_')) return true;
  return false;
}

export function setRoomBotDifficulty(roomId: string, diff: BotDifficulty): void {
  try {
    localStorage.setItem(`${DIFF_STORAGE_PREFIX}${roomId}`, diff);
  } catch {
    // ignore storage quota errors
  }
}

export function getRoomBotDifficulty(roomId: string): BotDifficulty {
  try {
    const val = localStorage.getItem(`${DIFF_STORAGE_PREFIX}${roomId}`);
    if (val === 'santai' || val === 'jago' || val === 'pro') return val;
  } catch {
    // ignore
  }
  return 'jago';
}

function makeBotId(): string {
  const arr = new Uint8Array(4);
  crypto.getRandomValues(arr);
  const hex = Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `bot_${Date.now().toString(36)}_${hex}`;
}

function pickNextBotTemplate(existingSeats: Record<string, RoomSeat>): BotTemplate {
  const usedNames = new Set(Object.values(existingSeats).map((s) => s.name));
  const free = BOT_ROSTER.filter((b) => !usedNames.has(b.name));
  const pool = free.length > 0 ? free : BOT_ROSTER;
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return pool[arr[0] % pool.length];
}

function randomFloat(): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] / 0xffffffff;
}

export async function addBotToRoom(
  roomId: string,
  hostId: string
): Promise<{ ok: boolean; error?: string; botId?: string }> {
  const roomRef = doc(db, 'rooms', roomId);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return { ok: false, error: 'Room tidak ditemukan.' };
      const data = snap.data() as RoomDoc;
      if (data.hostId !== hostId) {
        return { ok: false, error: 'Hanya host yang bisa menambah bot.' };
      }
      if (data.status !== 'waiting') {
        return { ok: false, error: 'Game sudah dimulai.' };
      }
      if (data.playerIds.length >= data.maxPlayers) {
        return { ok: false, error: 'Room sudah penuh!' };
      }

      if (data.bet > 0) {
        return {
          ok: false,
          error: 'Tambah Bot hanya tersedia untuk room Gratis.',
        };
      }

      const existingColors = data.playerIds
        .map((pid) => data.seats[pid]?.color)
        .filter(Boolean) as LudoColor[];
      const assignedColor = pickSeatColor(existingColors, data.maxPlayers);
      const tpl = pickNextBotTemplate(data.seats);
      const botId = makeBotId();

      const botSeat: RoomSeat = {
        id: botId,
        name: tpl.name,
        gender: tpl.gender,
        avatarId: tpl.avatarId,
        avatarColor: tpl.avatarColor,
        isOwner: false,
        isBot: true,
        color: assignedColor,
        joinedAt: Date.now(),
      };

      const nextPlayerIds = [...data.playerIds, botId];
      const nextSeats = { ...data.seats, [botId]: botSeat };

      tx.update(roomRef, {
        playerIds: nextPlayerIds,
        seats: nextSeats,
        pot: 0,
        updatedAt: serverTimestamp(),
      });
      return { ok: true, botId };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function fillAndStartBotMatch(params: {
  game: GameId;
  totalPlayers: number;
  difficulty: BotDifficulty;
  profile: PlayerProfile;
}): Promise<{ ok: true; roomCode: string } | { ok: false; error: string }> {
  const { game, totalPlayers, difficulty, profile } = params;
  const clampedPlayers = Math.max(2, Math.min(game === 'gartic' ? 6 : 4, totalPlayers));

  const created = await createRoom({
    game,
    maxPlayers: clampedPlayers,
    bet: 0,
    profile,
  });
  if (!created.ok) return created;

  const { roomCode } = created;
  setRoomBotDifficulty(roomCode, difficulty);

  for (let i = 1; i < clampedPlayers; i++) {
    const added = await addBotToRoom(roomCode, profile.id);
    if (!added.ok) break;
  }

  let started: { ok: boolean; error?: string } = { ok: false };
  if (game === 'ludo') started = await startLudoMatch(roomCode, profile.id);
  else if (game === 'ular_tangga') started = await startSnakesMatch(roomCode, profile.id);
  else if (game === 'uno') started = await startUnoMatch(roomCode, profile.id);
  else if (game === 'gartic') started = await startGarticMatch(roomCode, profile.id);
  else if (game === 'monopoli') started = await startMonopolyMatch(roomCode, profile.id);

  if (!started.ok) {
    return { ok: false, error: started.error ?? 'Gagal memulai game lawan bot.' };
  }

  return { ok: true, roomCode };
}

/* ==================== SMART BOT AI: LUDO ==================== */
function pickBestLudoPawn(
  room: RoomDoc,
  botId: string,
  valid: number[],
  dice: number,
  difficulty: BotDifficulty
): number {
  if (valid.length === 1) return valid[0];
  const ludo = room.ludo;
  if (!ludo) return valid[0];

  if (difficulty === 'santai' && randomFloat() < 0.38) {
    return valid[Math.floor(randomFloat() * valid.length)];
  }

  const myColor = room.seats[botId]?.color ?? 'red';
  const myPositions = ludo.positions[botId] ?? [-1, -1, -1, -1];

  let bestPawn = valid[0];
  let bestScore = -999;

  for (const idx of valid) {
    const from = myPositions[idx];
    const to = from === -1 ? 0 : from + dice;
    let score = 0;

    if (to === 56) score += 110; // Reach finish!
    if (from === -1) score += 65; // Leave yard!
    if (to >= 51 && to < 56) score += 45 + (to - 50) * 6; // Inside safe home stretch

    const destGlobal = getGlobalTrackIndex(myColor, to);
    const fromGlobal = getGlobalTrackIndex(myColor, from);

    // Check if capturing opponent pawn
    if (destGlobal !== null && !SAFE_TRACK_INDICES.has(destGlobal)) {
      for (const oppId of ludo.turnOrder) {
        if (oppId === botId) continue;
        const oppColor = room.seats[oppId]?.color ?? 'red';
        const oppPawns = ludo.positions[oppId] ?? [];
        for (const op of oppPawns) {
          if (getGlobalTrackIndex(oppColor, op) === destGlobal) {
            score += difficulty === 'pro' ? 140 : 100;
          }
        }
      }
    }

    // Bonus for safe star/start tile
    if (destGlobal !== null && SAFE_TRACK_INDICES.has(destGlobal)) {
      score += 32;
    }

    // Check if escaping immediate danger (pro/jago)
    if (difficulty !== 'santai' && fromGlobal !== null && !SAFE_TRACK_INDICES.has(fromGlobal)) {
      for (const oppId of ludo.turnOrder) {
        if (oppId === botId) continue;
        const oppColor = room.seats[oppId]?.color ?? 'red';
        const oppPawns = ludo.positions[oppId] ?? [];
        for (const op of oppPawns) {
          const og = getGlobalTrackIndex(oppColor, op);
          if (og !== null) {
            const dist = (fromGlobal - og + 52) % 52;
            if (dist >= 1 && dist <= 6) score += 28;
          }
        }
      }
    }

    // Prefer advancing further along board
    if (to > 0) score += to * 0.4;

    if (score > bestScore) {
      bestScore = score;
      bestPawn = idx;
    }
  }

  return bestPawn;
}

export async function runLudoBotTurn(
  room: RoomDoc,
  botId: string,
  difficulty: BotDifficulty
): Promise<void> {
  const ludo = room.ludo;
  if (!ludo || room.status !== 'playing') return;
  if (ludo.turnOrder[ludo.turnIndex] !== botId) return;

  if (ludo.phase === 'roll') {
    await rollLudoDice(room.id, botId);
    return;
  }

  if (ludo.phase === 'move' && ludo.diceValue) {
    const myPos = ludo.positions[botId] ?? [-1, -1, -1, -1];
    const valid = getValidPawnIndices(myPos, ludo.diceValue);
    if (valid.length === 0) return;
    const chosen = pickBestLudoPawn(room, botId, valid, ludo.diceValue, difficulty);
    await moveLudoPawn(room.id, botId, chosen);
  }
}

/* ==================== SMART BOT AI: ULAR TANGGA ==================== */
export async function runSnakesBotTurn(room: RoomDoc, botId: string): Promise<void> {
  if (!room.snakes || room.status !== 'playing') return;
  if (room.snakes.turnOrder[room.snakes.turnIndex] !== botId) return;
  await rollSnakesDice(room.id, botId);
}

/* ==================== SMART BOT AI: UNO ==================== */
function pickMostCommonColor(cards: UnoCard[]): Exclude<UnoColor, 'wild'> {
  const counts: Record<Exclude<UnoColor, 'wild'>, number> = {
    red: 0,
    yellow: 0,
    green: 0,
    blue: 0,
  };
  for (const c of cards) {
    if (c.color !== 'wild') counts[c.color]++;
  }
  let best: Exclude<UnoColor, 'wild'> = 'red';
  let bestN = -1;
  for (const col of UNO_COLORS) {
    if (counts[col] > bestN) {
      bestN = counts[col];
      best = col;
    }
  }
  return best;
}

function scoreUnoCard(card: UnoCard, hand: UnoCard[], difficulty: BotDifficulty): number {
  if (card.color === 'wild') {
    if (card.value === 'wild4') return difficulty === 'pro' ? 30 : 12;
    return difficulty === 'pro' ? 25 : 10;
  }
  if (card.value === 'draw2') return 70;
  if (card.value === 'skip') return 60;
  if (card.value === 'reverse') return 55;
  const num = Number(card.value);
  const sameColorCount = hand.filter((c) => c.color === card.color).length;
  return (Number.isFinite(num) ? num : 0) + sameColorCount * (difficulty === 'pro' ? 6 : 2);
}

export async function runUnoBotTurn(
  room: RoomDoc,
  botId: string,
  difficulty: BotDifficulty
): Promise<void> {
  const uno = room.uno;
  if (!uno || room.status !== 'playing') return;
  if (uno.turnOrder[uno.turnIndex] !== botId) return;

  // Occasionally catch a forgetful human who didn't press UNO!
  if (uno.unoVulnerableId && uno.unoVulnerableId !== botId) {
    const catchChance = difficulty === 'pro' ? 0.85 : difficulty === 'jago' ? 0.55 : 0.25;
    if (randomFloat() < catchChance) {
      await catchUnoForgetful(room.id, botId);
    }
  }

  const handSnap = await getDoc(doc(db, 'rooms', room.id, 'unoHands', botId));
  if (!handSnap.exists()) return;
  const hand = (handSnap.data() as UnoHandDoc).cards || [];

  // If bot just drew a playable card, play it or pass
  if (uno.drawnCard) {
    if (canPlayUnoCard(uno.drawnCard, uno.topCard, uno.activeColor)) {
      const chosenColor =
        uno.drawnCard.color === 'wild'
          ? pickMostCommonColor(hand.filter((c) => c.id !== uno.drawnCard!.id))
          : undefined;
      if (hand.length === 2 && (difficulty === 'pro' || randomFloat() < 0.78)) {
        await callUno(room.id, botId);
      }
      await playUnoCard({
        roomId: room.id,
        playerId: botId,
        cardId: uno.drawnCard.id,
        chosenColor,
      });
    } else {
      await passUnoAfterDraw(room.id, botId);
    }
    return;
  }

  const playable = hand.filter((c) => canPlayUnoCard(c, uno.topCard, uno.activeColor));
  if (playable.length === 0) {
    await drawUnoCard(room.id, botId);
    return;
  }

  const sorted =
    difficulty === 'santai'
      ? [...playable].sort(() => randomFloat() - 0.5)
      : [...playable].sort((a, b) => scoreUnoCard(b, hand, difficulty) - scoreUnoCard(a, hand, difficulty));
  const pick = sorted[0];

  // Remember to call UNO when dropping to 1 card left
  if (hand.length === 2) {
    const callChance = difficulty === 'pro' ? 0.98 : difficulty === 'jago' ? 0.8 : 0.5;
    if (randomFloat() < callChance) {
      await callUno(room.id, botId);
    }
  }

  const chosenColor =
    pick.color === 'wild'
      ? pickMostCommonColor(hand.filter((c) => c.id !== pick.id))
      : undefined;

  await playUnoCard({
    roomId: room.id,
    playerId: botId,
    cardId: pick.id,
    chosenColor,
  });
}

/* ==================== SMART BOT AI: MONOPOLI ==================== */
export async function runMonopolyBotTurn(
  room: RoomDoc,
  botId: string,
  difficulty: BotDifficulty
): Promise<void> {
  const m = room.monopoly;
  if (!m || room.status !== 'playing') return;
  if (m.turnOrder[m.turnIndex] !== botId) return;

  const cash = m.cash[botId] ?? 0;

  if (m.phase === 'jail_choice') {
    const hasFreeCard = (m.jailFreeCards[botId] ?? 0) > 0;
    if (hasFreeCard || (cash >= MONOPOLY_JAIL_BAIL + 2000 && difficulty !== 'santai')) {
      await payJailBail(room.id, botId);
    } else {
      await rollMonopolyDice(room.id, botId);
    }
    return;
  }

  if (m.phase === 'roll') {
    await rollMonopolyDice(room.id, botId);
    return;
  }

  if (m.phase === 'card_reveal') {
    await applyMonopolyCard(room.id, botId);
    return;
  }

  if (m.phase === 'buy_offer' && m.activeOfferTile !== null) {
    const tile = MONOPOLY_TILES[m.activeOfferTile];
    const price = tile?.price ?? 0;
    const minReserve = difficulty === 'pro' ? 600 : difficulty === 'jago' ? 1200 : 2500;
    const groupTiles = tile?.group ? COLOR_GROUP_TILES[tile.group] ?? [] : [];
    const completesGroup =
      groupTiles.length > 0 &&
      groupTiles.filter((t) => t !== tile.index && m.properties[String(t)]?.ownerId === botId)
        .length ===
        groupTiles.length - 1;

    const shouldBuy =
      cash >= price &&
      (completesGroup || cash - price >= minReserve || (difficulty === 'santai' && randomFloat() < 0.65));

    if (shouldBuy) {
      await buyOfferedProperty(room.id, botId);
    } else {
      await skipBuyProperty(room.id, botId);
    }
    return;
  }

  if (m.phase === 'end_turn') {
    // Smartly build houses if owning a full color group and cash is comfortable
    if (difficulty !== 'santai') {
      const buildable = getBuildableTiles(m, botId);
      if (buildable.length > 0) {
        const targetTile = buildable[0];
        const cost = MONOPOLY_TILES[targetTile]?.houseCost ?? 0;
        const keepCash = difficulty === 'pro' ? 1800 : 3000;
        if (cost > 0 && cash - cost >= keepCash) {
          await buildHouse(room.id, botId, targetTile);
          return;
        }
      }
    }
    await endMonopolyTurn(room.id, botId);
  }
}

/* ==================== SMART BOT AI: GARTIC ==================== */
const garticActiveDrawings = new Set<string>();
const garticGuessState = new Map<string, { attempts: number; lastGuessAt: number }>();

const FUN_WRONG_GUESSES = [
  'Kucing', 'Rumah', 'Bola', 'Mobil', 'Pohon', 'Bintang', 'Ikan', 'Pizza', 'Payung', 'Gelas',
  'Donat', 'Awan', 'Topi', 'Buku', 'Bunga', 'Roket', 'Gunung', 'Matahari', 'Robot', 'Sepeda',
];

async function drawDoodleAsBot(roomId: string, roundKey: string, word: string): Promise<void> {
  const lockKey = `${roomId}:${roundKey}`;
  if (garticActiveDrawings.has(lockKey)) return;
  garticActiveDrawings.add(lockKey);

  try {
    const strokes = getBotDoodleForWord(word);
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i];
      await pushGarticStroke(roomId, {
        id: `b_${Date.now().toString(36)}_${i}_${Math.floor(randomFloat() * 9999)}`,
        roundKey,
        groupId: `bg_${roundKey}_${i}`,
        color: s.color,
        size: s.size,
        eraser: false,
        points: s.points,
        seq: i + 1,
      });
      await new Promise((r) => window.setTimeout(r, 420));
    }
  } finally {
    // keep locked for this roundKey so it won't redraw twice
    window.setTimeout(() => garticActiveDrawings.delete(lockKey), 90_000);
  }
}

export async function runGarticBotStep(
  room: RoomDoc,
  difficulty: BotDifficulty
): Promise<void> {
  const g = room.gartic;
  if (!g || room.status !== 'playing') return;

  const drawerId = g.turnOrder[g.drawerIndex];
  const drawerIsBot = isBotSeat(room.seats[drawerId], drawerId);

  // 1) If Bot is the Drawer
  if (drawerIsBot && g.phase === 'choosing' && g.wordOptions.length > 0) {
    const chosen = g.wordOptions[Math.floor(randomFloat() * g.wordOptions.length)];
    await chooseGarticWord(room.id, drawerId, chosen);
    return;
  }

  if (drawerIsBot && g.phase === 'drawing') {
    const secret = await getGarticSecretWord(room.id);
    if (secret) {
      void drawDoodleAsBot(room.id, g.roundKey, secret);
    }
  }

  // 2) Any Bots who are Guessers (if human or another bot is drawing)
  if (g.phase === 'drawing') {
    const elapsedMs = 80_000 - Math.max(0, g.turnEndsAt - Date.now());
    const minSolveMs =
      difficulty === 'pro' ? 16_000 : difficulty === 'jago' ? 28_000 : 44_000;
    const solveProb =
      difficulty === 'pro' ? 0.34 : difficulty === 'jago' ? 0.2 : 0.11;

    const secret = elapsedMs >= minSolveMs ? await getGarticSecretWord(room.id) : '';

    for (const pid of g.turnOrder) {
      if (pid === drawerId) continue;
      if (!isBotSeat(room.seats[pid], pid)) continue;
      if (g.guessedIds.includes(pid)) continue;

      const key = `${room.id}:${g.roundKey}:${pid}`;
      const st = garticGuessState.get(key) ?? { attempts: 0, lastGuessAt: 0 };
      if (Date.now() - st.lastGuessAt < 5500) continue;

      if (secret && elapsedMs >= minSolveMs && randomFloat() < solveProb) {
        garticGuessState.set(key, { attempts: st.attempts + 1, lastGuessAt: Date.now() });
        await submitGarticGuess(room.id, pid, secret);
        return; // handle one guess per tick
      }

      // Occasional playful wrong guess attempt
      if (elapsedMs > 9_000 && st.attempts < 2 && randomFloat() < 0.14) {
        const fakePool = FUN_WRONG_GUESSES.filter((w) => GARTIC_WORDS.includes(w));
        const wrong = fakePool[Math.floor(randomFloat() * fakePool.length)] ?? 'Bola';
        garticGuessState.set(key, { attempts: st.attempts + 1, lastGuessAt: Date.now() });
        await submitGarticGuess(room.id, pid, wrong);
      }
    }
  }
}
