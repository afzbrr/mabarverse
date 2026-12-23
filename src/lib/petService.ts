import {
  collection,
  deleteDoc,
  doc,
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
import { PlayerProfile } from '../types/game';
import {
  CatBreedId,
  MAX_PETS_PER_PLAYER,
  PET_ACCESSORIES,
  PET_BATH_COOLDOWN_MS,
  PET_DECORS,
  PET_ELUS_COOLDOWN_MS,
  PET_FOODS,
  PET_LEVEL_UP_COIN,
  PET_XP_PER_LEVEL,
  PetActionKind,
  PetCareMode,
  PetDoc,
  PetFoodId,
  PetLogDoc,
  PetParentInfo,
} from '../types/pet';
import { db } from './firebase';
import { getDefaultAvatarId } from './avatarCatalog';
import { generateRoomCode } from './storage';

const PET_LOCAL_ID_KEY = 'mabarverse_pet_id_v1';

// Decay rates per real hour while awake (cat NEVER dies — floors at 0)
const HUNGER_DECAY_PER_HR = 8.5;
const HAPPINESS_DECAY_PER_HR = 6.0;
const CLEANLINESS_DECAY_PER_HR = 4.8;
const ENERGY_DECAY_PER_HR = 5.5;
const ENERGY_SLEEP_GAIN_PER_HR = 38.0; // full nap in ~2.5 hrs (and visible live tick!)

function makeId(prefix: string): string {
  const arr = new Uint8Array(6);
  crypto.getRandomValues(arr);
  const hex = Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${prefix}_${Date.now().toString(36)}_${hex}`;
}

export function getSavedPetId(): string | null {
  try {
    return localStorage.getItem(PET_LOCAL_ID_KEY);
  } catch {
    return null;
  }
}

export function setSavedPetId(petId: string | null): void {
  try {
    if (petId) localStorage.setItem(PET_LOCAL_ID_KEY, petId);
    else localStorage.removeItem(PET_LOCAL_ID_KEY);
  } catch {
    // ignore
  }
}

export function computeLivePetStats(pet: PetDoc, nowMs = Date.now()): {
  hunger: number;
  happiness: number;
  cleanliness: number;
  energy: number;
} {
  const elapsedMs = Math.max(0, nowMs - (pet.lastStatsAt || nowMs));
  const hours = elapsedMs / 3_600_000;

  if (pet.isSleeping) {
    return {
      hunger: Math.max(0, Math.min(100, pet.hunger - hours * HUNGER_DECAY_PER_HR * 0.45)),
      happiness: Math.max(0, Math.min(100, pet.happiness - hours * HAPPINESS_DECAY_PER_HR * 0.25)),
      cleanliness: Math.max(0, Math.min(100, pet.cleanliness - hours * CLEANLINESS_DECAY_PER_HR * 0.25)),
      energy: Math.max(0, Math.min(100, pet.energy + hours * ENERGY_SLEEP_GAIN_PER_HR)),
    };
  }

  return {
    hunger: Math.max(0, Math.min(100, pet.hunger - hours * HUNGER_DECAY_PER_HR)),
    happiness: Math.max(0, Math.min(100, pet.happiness - hours * HAPPINESS_DECAY_PER_HR)),
    cleanliness: Math.max(0, Math.min(100, pet.cleanliness - hours * CLEANLINESS_DECAY_PER_HR)),
    energy: Math.max(0, Math.min(100, pet.energy - hours * ENERGY_DECAY_PER_HR)),
  };
}

export function doesPetNeedAttention(pet: PetDoc | null): boolean {
  if (!pet) return false;
  const s = computeLivePetStats(pet);
  return s.hunger < 35 || s.cleanliness < 35 || s.happiness < 35 || (!pet.isSleeping && s.energy < 25);
}

export function getPetNeedText(pet: PetDoc): string | null {
  const s = computeLivePetStats(pet);
  if (pet.isSleeping) return `${pet.name} lagi tidur nyenyak...`;
  if (s.hunger < 25) return `${pet.name} lapar banget...`;
  if (s.hunger < 40) return `${pet.name} lapar...`;
  if (s.cleanliness < 30) return `${pet.name} kotor, mandiin yuk!`;
  if (s.energy < 25) return `${pet.name} ngantuk...`;
  if (s.happiness < 35) return `${pet.name} bosen, ajak main dong!`;
  return null;
}

export function getPetUrgency(pet: PetDoc, nowMs = Date.now()): {
  needsAttention: boolean;
  label: string | null;
  minStat: number;
} {
  const s = computeLivePetStats(pet, nowMs);
  if (pet.isSleeping) {
    if (s.hunger < 30) return { needsAttention: true, label: 'Lapar', minStat: s.hunger };
    return { needsAttention: false, label: 'Tidur', minStat: Math.min(s.hunger, s.happiness, s.cleanliness) + 50 };
  }
  const issues: Array<{ val: number; label: string }> = [];
  if (s.hunger < 35) issues.push({ val: s.hunger, label: 'Lapar' });
  if (s.cleanliness < 35) issues.push({ val: s.cleanliness, label: 'Kotor' });
  if (s.energy < 25) issues.push({ val: s.energy, label: 'Ngantuk' });
  if (s.happiness < 35) issues.push({ val: s.happiness, label: 'Bosen' });

  if (issues.length > 0) {
    issues.sort((a, b) => a.val - b.val);
    return { needsAttention: true, label: issues[0].label, minStat: issues[0].val };
  }
  return {
    needsAttention: false,
    label: null,
    minStat: Math.min(s.hunger, s.happiness, s.cleanliness, s.energy),
  };
}

export function getCoParentName(pet: PetDoc, myPlayerId: string): string | null {
  const otherId = pet.parentIds.find((pid) => pid !== myPlayerId);
  if (!otherId) return null;
  return pet.parents[otherId]?.name ?? 'Teman';
}

export function formatParentsLabel(pet: PetDoc): string {
  const names = pet.parentIds
    .map((pid) => pet.parents[pid]?.name)
    .filter(Boolean) as string[];
  if (names.length === 0) return 'Belum ada perawat';
  if (names.length === 1) return `Dirawat oleh ${names[0]}`;
  return `Dirawat oleh ${names[0]} & ${names[1]}`;
}

function buildParentInfo(profile: PlayerProfile): PetParentInfo {
  return {
    id: profile.id,
    name: profile.name,
    gender: profile.gender,
    avatarId: profile.avatarId || getDefaultAvatarId(profile.gender),
    avatarColor: profile.avatarColor,
    isOwner: profile.isOwner,
    joinedAt: Date.now(),
  };
}

function applyXpGain(currentXp: number, currentLevel: number, xpGain: number): {
  xp: number;
  level: number;
  leveledUp: boolean;
  rewardCoins: number;
} {
  let xp = currentXp + xpGain;
  let level = currentLevel;
  let leveledUp = false;
  let rewardCoins = 0;

  while (xp >= PET_XP_PER_LEVEL) {
    xp -= PET_XP_PER_LEVEL;
    level += 1;
    leveledUp = true;
    rewardCoins += PET_LEVEL_UP_COIN;
  }

  return { xp, level, leveledUp, rewardCoins };
}

async function addPetLog(
  petId: string,
  profile: PlayerProfile,
  action: string,
  message: string
): Promise<void> {
  const logId = makeId('plog');
  const logRef = doc(db, 'pets', petId, 'logs', logId);
  const payload: PetLogDoc = {
    id: logId,
    actorId: profile.id,
    actorName: profile.name.slice(0, 24),
    action: action.slice(0, 32),
    message: message.slice(0, 120),
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(logRef, payload);
  } catch (err) {
    console.warn('Gagal simpan log perawatan pet:', err);
  }
}

export async function findMyPet(playerId: string): Promise<PetDoc | null> {
  try {
    const q = query(
      collection(db, 'pets'),
      where('parentIds', 'array-contains', playerId),
      limit(5)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const pet = snap.docs[0].data() as PetDoc;
    setSavedPetId(pet.id);
    return pet;
  } catch (err) {
    console.warn('Gagal mencari data pet:', err);
    return null;
  }
}

export function subscribeToMyPets(
  playerId: string,
  onData: (pets: PetDoc[]) => void
): () => void {
  const q = query(
    collection(db, 'pets'),
    where('parentIds', 'array-contains', playerId),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as PetDoc)
        .sort((a, b) => (b.lastStatsAt ?? 0) - (a.lastStatsAt ?? 0));
      onData(list);
    },
    (err) => console.warn('My pets listener error:', err)
  );
}

export async function createPet(params: {
  profile: PlayerProfile;
  name: string;
  breed: CatBreedId;
  careMode: PetCareMode;
}): Promise<{ ok: true; pet: PetDoc } | { ok: false; error: string }> {
  const cleanName = params.name.trim().slice(0, 15);
  if (cleanName.length < 1) {
    return { ok: false, error: 'Kasih nama kucingmu dulu ya!' };
  }

  // Enforce max 6 pets per non-owner player (Owner Faiz unlimited!)
  if (!params.profile.isOwner) {
    try {
      const existingSnap = await getDocs(
        query(
          collection(db, 'pets'),
          where('parentIds', 'array-contains', params.profile.id),
          limit(MAX_PETS_PER_PLAYER + 2)
        )
      );
      if (existingSnap.size >= MAX_PETS_PER_PLAYER) {
        return { ok: false, error: 'Pet kamu sudah banyak, rawat yang ada dulu ya' };
      }
    } catch {
      // ignore read check failure and proceed
    }
  }

  const petId = makeId('pet');
  const inviteCode = generateRoomCode();
  const now = Date.now();
  const parent = buildParentInfo(params.profile);

  const payload: PetDoc = {
    id: petId,
    inviteCode,
    name: cleanName,
    breed: params.breed,
    careMode: params.careMode,
    parentIds: [params.profile.id],
    parents: { [params.profile.id]: parent },
    hunger: 85,
    happiness: 85,
    cleanliness: 90,
    energy: 92,
    affection: 10,
    xp: 0,
    level: 1,
    isSleeping: false,
    lastBathAt: 0,
    lastPetAt: 0,
    lastAction: {
      kind: 'idle',
      actorId: params.profile.id,
      actorName: params.profile.name,
      seq: 1,
      at: now,
    },
    lastStatsAt: now,
    foodInventory: { susu: 2, ikan: 1, snack: 1, ayam: 0 },
    ownedAccessories: [],
    equippedAccessory: null,
    ownedDecor: [],
    activeDecor: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'pets', petId), payload);
    setSavedPetId(petId);
    await addPetLog(petId, params.profile, 'adopt', `${params.profile.name} mengadopsi ${cleanName}!`);
    return { ok: true, pet: payload };
  } catch (err) {
    console.warn('Gagal membuat pet:', err);
    return { ok: false, error: 'Gagal menyimpan pet. Cek koneksi lalu coba lagi.' };
  }
}

export async function joinPetByInviteCode(params: {
  rawCode: string;
  profile: PlayerProfile;
}): Promise<{ ok: true; pet: PetDoc } | { ok: false; error: string }> {
  const code = params.rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) {
    return { ok: false, error: 'Kode undangan pet harus 6 karakter huruf/angka.' };
  }

  // Enforce max 6 pets per non-owner when joining a co-parent pet
  if (!params.profile.isOwner) {
    try {
      const existingSnap = await getDocs(
        query(
          collection(db, 'pets'),
          where('parentIds', 'array-contains', params.profile.id),
          limit(MAX_PETS_PER_PLAYER + 2)
        )
      );
      if (existingSnap.size >= MAX_PETS_PER_PLAYER) {
        return { ok: false, error: 'Pet kamu sudah banyak, rawat yang ada dulu ya' };
      }
    } catch {
      // ignore
    }
  }

  try {
    const q = query(collection(db, 'pets'), where('inviteCode', '==', code), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { ok: false, error: 'Kode undangan pet tidak ditemukan!' };
    }
    const foundDoc = snap.docs[0];
    const petRef = doc(db, 'pets', foundDoc.id);

    const result = await runTransaction(db, async (tx) => {
      const fresh = await tx.get(petRef);
      if (!fresh.exists()) {
        return { ok: false as const, error: 'Data pet tidak ditemukan.' };
      }
      const data = fresh.data() as PetDoc;
      if (data.parentIds.includes(params.profile.id)) {
        return { ok: true as const, pet: data };
      }
      if (data.careMode === 'solo') {
        return { ok: false as const, error: 'Pet ini disetel untuk rawat sendiri.' };
      }
      if (data.parentIds.length >= 2) {
        return { ok: false as const, error: 'Pet ini sudah punya 2 perawat!' };
      }

      const nextParentIds = [...data.parentIds, params.profile.id];
      const nextParents = {
        ...data.parents,
        [params.profile.id]: buildParentInfo(params.profile),
      };
      tx.update(petRef, {
        parentIds: nextParentIds,
        parents: nextParents,
        updatedAt: serverTimestamp(),
      });
      return {
        ok: true as const,
        pet: { ...data, parentIds: nextParentIds, parents: nextParents },
      };
    });

    if (result.ok) {
      setSavedPetId(result.pet.id);
      await addPetLog(
        result.pet.id,
        params.profile,
        'join',
        `${params.profile.name} ikut merawat ${result.pet.name}!`
      );
    }
    return result;
  } catch (err) {
    console.warn('Gagal gabung pet:', err);
    return { ok: false, error: 'Gagal bergabung. Coba lagi sebentar.' };
  }
}

export function subscribeToPet(
  petId: string,
  onData: (pet: PetDoc | null) => void
): () => void {
  return onSnapshot(
    doc(db, 'pets', petId),
    (snap) => {
      if (!snap.exists()) onData(null);
      else onData(snap.data() as PetDoc);
    },
    (err) => console.warn('Pet listener error:', err)
  );
}

export function subscribeToPetLogs(
  petId: string,
  onData: (logs: PetLogDoc[]) => void
): () => void {
  const q = query(collection(db, 'pets', petId, 'logs'), limit(40));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as PetLogDoc)
        .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      onData(list);
    },
    (err) => console.warn('Pet logs error:', err)
  );
}

function nextActionObj(
  current: PetDoc,
  kind: PetActionKind,
  profile: PlayerProfile,
  detail?: string
) {
  return {
    kind,
    actorId: profile.id,
    actorName: profile.name,
    ...(detail ? { detail } : {}),
    seq: (current.lastAction?.seq ?? 0) + 1,
    at: Date.now(),
  };
}

export async function feedPet(params: {
  petId: string;
  foodId: PetFoodId;
  profile: PlayerProfile;
}): Promise<{ ok: true; cost: number; leveledUp: boolean; rewardCoins: number } | { ok: false; error: string }> {
  const food = PET_FOODS.find((f) => f.id === params.foodId);
  if (!food) return { ok: false, error: 'Makanan tidak ditemukan.' };
  const petRef = doc(db, 'pets', params.petId);

  try {
    const res = await runTransaction(db, async (tx) => {
      const snap = await tx.get(petRef);
      if (!snap.exists()) return { ok: false as const, error: 'Pet tidak ditemukan.' };
      const pet = snap.data() as PetDoc;
      if (pet.isSleeping) return { ok: false as const, error: `${pet.name} lagi tidur! Bangunkan dulu.` };

      const live = computeLivePetStats(pet);
      const inv = { ...(pet.foodInventory || {}) };
      const stock = inv[food.id] ?? 0;
      let cost = 0;

      if (stock > 0) {
        inv[food.id] = stock - 1;
      } else {
        cost = params.profile.isOwner ? 0 : food.price;
      }

      const coBonus = pet.parentIds.length > 1 ? 2 : 1;
      const xpRes = applyXpGain(pet.xp, pet.level, food.xpGain);
      const now = Date.now();

      tx.update(petRef, {
        hunger: Math.min(100, Math.round((live.hunger + food.hungerGain) * 10) / 10),
        happiness: Math.min(100, Math.round((live.happiness + food.happyGain) * 10) / 10),
        cleanliness: Math.round(live.cleanliness * 10) / 10,
        energy: Math.round(live.energy * 10) / 10,
        affection: pet.affection + 2 * coBonus,
        xp: xpRes.xp,
        level: xpRes.level,
        foodInventory: inv,
        lastStatsAt: now,
        lastAction: nextActionObj(pet, 'eat', params.profile, food.id),
        updatedAt: serverTimestamp(),
      });

      return {
        ok: true as const,
        petName: pet.name,
        cost,
        leveledUp: xpRes.leveledUp,
        rewardCoins: xpRes.rewardCoins,
      };
    });

    if (res.ok) {
      await addPetLog(
        params.petId,
        params.profile,
        'feed',
        `${params.profile.name} ngasih makan ${food.name} ke ${res.petName}`
      );
      return { ok: true, cost: res.cost, leveledUp: res.leveledUp, rewardCoins: res.rewardCoins };
    }
    return res;
  } catch (err) {
    console.warn('Gagal kasih makan pet:', err);
    return { ok: false, error: 'Gagal kasih makan. Coba lagi!' };
  }
}

export async function petElusCat(params: {
  petId: string;
  profile: PlayerProfile;
}): Promise<{ ok: true; leveledUp: boolean; rewardCoins: number } | { ok: false; error: string }> {
  const petRef = doc(db, 'pets', params.petId);
  try {
    const res = await runTransaction(db, async (tx) => {
      const snap = await tx.get(petRef);
      if (!snap.exists()) return { ok: false as const, error: 'Pet tidak ditemukan.' };
      const pet = snap.data() as PetDoc;
      const now = Date.now();
      if (now - (pet.lastPetAt || 0) < PET_ELUS_COOLDOWN_MS) {
        const waitSec = Math.ceil((PET_ELUS_COOLDOWN_MS - (now - pet.lastPetAt)) / 1000);
        return { ok: false as const, error: `Tunggu ${waitSec} detik dulu biar ${pet.name} santai~` };
      }

      const live = computeLivePetStats(pet, now);
      const coBonus = pet.parentIds.length > 1 ? 2 : 1;
      const xpRes = applyXpGain(pet.xp, pet.level, 6);

      tx.update(petRef, {
        hunger: Math.round(live.hunger * 10) / 10,
        happiness: Math.min(100, Math.round((live.happiness + 8) * 10) / 10),
        cleanliness: Math.round(live.cleanliness * 10) / 10,
        energy: Math.round(live.energy * 10) / 10,
        affection: pet.affection + 2 * coBonus,
        xp: xpRes.xp,
        level: xpRes.level,
        lastPetAt: now,
        lastStatsAt: now,
        lastAction: nextActionObj(pet, 'pet', params.profile),
        updatedAt: serverTimestamp(),
      });
      return { ok: true as const, petName: pet.name, leveledUp: xpRes.leveledUp, rewardCoins: xpRes.rewardCoins };
    });

    if (res.ok) {
      await addPetLog(params.petId, params.profile, 'pet', `${params.profile.name} ngelus ${res.petName}`);
      return { ok: true, leveledUp: res.leveledUp, rewardCoins: res.rewardCoins };
    }
    return res;
  } catch {
    return { ok: false, error: 'Gagal ngelus pet.' };
  }
}

export async function completeBathPet(params: {
  petId: string;
  profile: PlayerProfile;
}): Promise<{ ok: true; leveledUp: boolean; rewardCoins: number } | { ok: false; error: string }> {
  const petRef = doc(db, 'pets', params.petId);
  try {
    const res = await runTransaction(db, async (tx) => {
      const snap = await tx.get(petRef);
      if (!snap.exists()) return { ok: false as const, error: 'Pet tidak ditemukan.' };
      const pet = snap.data() as PetDoc;
      if (pet.isSleeping) return { ok: false as const, error: `${pet.name} lagi tidur! Bangunkan dulu.` };
      const now = Date.now();
      if (now - (pet.lastBathAt || 0) < PET_BATH_COOLDOWN_MS) {
        const waitSec = Math.ceil((PET_BATH_COOLDOWN_MS - (now - pet.lastBathAt)) / 1000);
        return { ok: false as const, error: `${pet.name} masih wangi! Mandi lagi ${waitSec} detik lagi.` };
      }

      const live = computeLivePetStats(pet, now);
      const coBonus = pet.parentIds.length > 1 ? 2 : 1;
      const xpRes = applyXpGain(pet.xp, pet.level, 22);

      tx.update(petRef, {
        hunger: Math.round(live.hunger * 10) / 10,
        happiness: Math.min(100, Math.round((live.happiness + 10) * 10) / 10),
        cleanliness: 100,
        energy: Math.max(0, Math.round((live.energy - 6) * 10) / 10),
        affection: pet.affection + 3 * coBonus,
        xp: xpRes.xp,
        level: xpRes.level,
        lastBathAt: now,
        lastStatsAt: now,
        lastAction: nextActionObj(pet, 'bath', params.profile),
        updatedAt: serverTimestamp(),
      });
      return { ok: true as const, petName: pet.name, leveledUp: xpRes.leveledUp, rewardCoins: xpRes.rewardCoins };
    });

    if (res.ok) {
      await addPetLog(params.petId, params.profile, 'bath', `${params.profile.name} mandiin ${res.petName}`);
      return { ok: true, leveledUp: res.leveledUp, rewardCoins: res.rewardCoins };
    }
    return res;
  } catch {
    return { ok: false, error: 'Gagal memandikan pet.' };
  }
}

export async function completePlayPet(params: {
  petId: string;
  profile: PlayerProfile;
  gameLabel: string;
  happinessGain: number;
  energyCost: number;
}): Promise<{ ok: true; leveledUp: boolean; rewardCoins: number } | { ok: false; error: string }> {
  const petRef = doc(db, 'pets', params.petId);
  try {
    const res = await runTransaction(db, async (tx) => {
      const snap = await tx.get(petRef);
      if (!snap.exists()) return { ok: false as const, error: 'Pet tidak ditemukan.' };
      const pet = snap.data() as PetDoc;
      if (pet.isSleeping) return { ok: false as const, error: `${pet.name} lagi tidur!` };

      const live = computeLivePetStats(pet);
      const coBonus = pet.parentIds.length > 1 ? 2 : 1;
      const xpRes = applyXpGain(pet.xp, pet.level, 26);

      tx.update(petRef, {
        hunger: Math.max(0, Math.round((live.hunger - 4) * 10) / 10),
        happiness: Math.min(100, Math.round((live.happiness + params.happinessGain) * 10) / 10),
        cleanliness: Math.max(0, Math.round((live.cleanliness - 5) * 10) / 10),
        energy: Math.max(0, Math.round((live.energy - params.energyCost) * 10) / 10),
        affection: pet.affection + 4 * coBonus,
        xp: xpRes.xp,
        level: xpRes.level,
        lastStatsAt: Date.now(),
        lastAction: nextActionObj(pet, 'play', params.profile, params.gameLabel),
        updatedAt: serverTimestamp(),
      });
      return { ok: true as const, petName: pet.name, leveledUp: xpRes.leveledUp, rewardCoins: xpRes.rewardCoins };
    });

    if (res.ok) {
      await addPetLog(
        params.petId,
        params.profile,
        'play',
        `${params.profile.name} main ${params.gameLabel} sama ${res.petName}`
      );
      return { ok: true, leveledUp: res.leveledUp, rewardCoins: res.rewardCoins };
    }
    return res;
  } catch {
    return { ok: false, error: 'Gagal menyimpan hasil main.' };
  }
}

export async function toggleSleepPet(params: {
  petId: string;
  profile: PlayerProfile;
  sleep: boolean;
}): Promise<boolean> {
  const petRef = doc(db, 'pets', params.petId);
  try {
    let petName = 'pet';
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(petRef);
      if (!snap.exists()) return;
      const pet = snap.data() as PetDoc;
      petName = pet.name;
      const live = computeLivePetStats(pet);
      tx.update(petRef, {
        hunger: Math.round(live.hunger * 10) / 10,
        happiness: Math.round(live.happiness * 10) / 10,
        cleanliness: Math.round(live.cleanliness * 10) / 10,
        energy: Math.round(live.energy * 10) / 10,
        isSleeping: params.sleep,
        lastStatsAt: Date.now(),
        lastAction: nextActionObj(pet, params.sleep ? 'sleep' : 'idle', params.profile),
        updatedAt: serverTimestamp(),
      });
    });
    await addPetLog(
      params.petId,
      params.profile,
      params.sleep ? 'sleep' : 'wake',
      params.sleep
        ? `${params.profile.name} nidurin ${petName}`
        : `${params.profile.name} bangunin ${petName}`
    );
    return true;
  } catch {
    return false;
  }
}

export async function renamePet(params: {
  petId: string;
  profile: PlayerProfile;
  newName: string;
}): Promise<{ ok: boolean; error?: string }> {
  const clean = params.newName.trim().slice(0, 15);
  if (clean.length < 1) return { ok: false, error: 'Nama pet tidak boleh kosong.' };
  const petRef = doc(db, 'pets', params.petId);
  try {
    const ok = await runTransaction(db, async (tx) => {
      const snap = await tx.get(petRef);
      if (!snap.exists()) return false;
      const pet = snap.data() as PetDoc;
      if (!pet.parentIds.includes(params.profile.id)) return false;
      tx.update(petRef, { name: clean, updatedAt: serverTimestamp() });
      return true;
    });
    if (!ok) return { ok: false, error: 'Hanya perawat pet yang bisa ganti nama!' };
    await addPetLog(params.petId, params.profile, 'rename', `${params.profile.name} ganti nama jadi ${clean}`);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Gagal mengganti nama pet.' };
  }
}

export async function buyPetShopItem(params: {
  petId: string;
  profile: PlayerProfile;
  category: 'food' | 'accessory' | 'decor';
  itemId: string;
}): Promise<{ ok: true; cost: number; label: string } | { ok: false; error: string }> {
  const petRef = doc(db, 'pets', params.petId);
  let price = 0;
  let label = '';

  if (params.category === 'food') {
    const f = PET_FOODS.find((x) => x.id === params.itemId);
    if (!f) return { ok: false, error: 'Item tidak ditemukan.' };
    price = params.profile.isOwner ? 0 : f.price;
    label = f.name;
  } else if (params.category === 'accessory') {
    const a = PET_ACCESSORIES.find((x) => x.id === params.itemId);
    if (!a) return { ok: false, error: 'Item tidak ditemukan.' };
    price = params.profile.isOwner ? 0 : a.price;
    label = a.name;
  } else {
    const d = PET_DECORS.find((x) => x.id === params.itemId);
    if (!d) return { ok: false, error: 'Item tidak ditemukan.' };
    price = params.profile.isOwner ? 0 : d.price;
    label = d.name;
  }

  if (!params.profile.isOwner && params.profile.coins < price) {
    return { ok: false, error: `Coin kurang! Butuh ${price.toLocaleString('id-ID')} coin.` };
  }

  try {
    const res = await runTransaction(db, async (tx) => {
      const snap = await tx.get(petRef);
      if (!snap.exists()) return { ok: false as const, error: 'Pet tidak ditemukan.' };
      const pet = snap.data() as PetDoc;

      if (params.category === 'food') {
        const inv = { ...(pet.foodInventory || {}) };
        inv[params.itemId] = (inv[params.itemId] ?? 0) + 1;
        tx.update(petRef, { foodInventory: inv, updatedAt: serverTimestamp() });
      } else if (params.category === 'accessory') {
        if (pet.ownedAccessories.includes(params.itemId)) {
          return { ok: false as const, error: 'Aksesoris ini sudah dimiliki!' };
        }
        tx.update(petRef, {
          ownedAccessories: [...pet.ownedAccessories, params.itemId],
          equippedAccessory: params.itemId,
          updatedAt: serverTimestamp(),
        });
      } else {
        if (pet.ownedDecor.includes(params.itemId)) {
          return { ok: false as const, error: 'Dekorasi ini sudah dimiliki!' };
        }
        tx.update(petRef, {
          ownedDecor: [...pet.ownedDecor, params.itemId],
          activeDecor: [...pet.activeDecor, params.itemId],
          updatedAt: serverTimestamp(),
        });
      }

      return { ok: true as const, petName: pet.name };
    });

    if (res.ok) {
      await addPetLog(
        params.petId,
        params.profile,
        'shop',
        `${params.profile.name} beli ${label} buat ${res.petName}`
      );
      return { ok: true, cost: price, label };
    }
    return res;
  } catch {
    return { ok: false, error: 'Gagal membeli item.' };
  }
}

export async function toggleEquipAccessory(petId: string, accessoryId: string | null): Promise<void> {
  try {
    await updateDoc(doc(db, 'pets', petId), {
      equippedAccessory: accessoryId,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // ignore
  }
}

export async function toggleActiveDecor(pet: PetDoc, decorId: string): Promise<void> {
  const has = pet.activeDecor.includes(decorId);
  const next = has
    ? pet.activeDecor.filter((id) => id !== decorId)
    : [...pet.activeDecor, decorId];
  try {
    await updateDoc(doc(db, 'pets', pet.id), {
      activeDecor: next,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // ignore
  }
}

export async function requestOrReleasePet(params: {
  petId: string;
  profile: PlayerProfile;
}): Promise<
  | { ok: true; status: 'deleted' }
  | { ok: true; status: 'waiting_partner'; partnerName: string }
  | { ok: false; error: string }
> {
  const petRef = doc(db, 'pets', params.petId);
  try {
    const txRes = await runTransaction(db, async (tx) => {
      const snap = await tx.get(petRef);
      if (!snap.exists()) return { ok: false as const, error: 'Pet tidak ditemukan.' };
      const pet = snap.data() as PetDoc;
      if (!pet.parentIds.includes(params.profile.id)) {
        return { ok: false as const, error: 'Hanya perawat pet ini yang bisa melepas.' };
      }

      // Solo pet: can be deleted immediately
      if (pet.parentIds.length <= 1) {
        tx.delete(petRef);
        return { ok: true as const, status: 'deleted' as const };
      }

      // Co-parent pet: requires both parents to agree via releaseVotes!
      const currentVotes = Array.isArray(pet.releaseVotes) ? pet.releaseVotes : [];
      const nextVotes = Array.from(new Set([...currentVotes, params.profile.id])).filter((id) =>
        pet.parentIds.includes(id)
      );

      tx.update(petRef, {
        releaseVotes: nextVotes,
        updatedAt: serverTimestamp(),
      });

      if (nextVotes.length >= pet.parentIds.length) {
        return { ok: true as const, status: 'ready_delete' as const };
      }
      const partnerName = getCoParentName(pet, params.profile.id) ?? 'perawat lainnya';
      return { ok: true as const, status: 'waiting_partner' as const, partnerName };
    });

    if (!txRes.ok) return txRes;
    if (txRes.status === 'ready_delete') {
      await deleteDoc(petRef);
      if (getSavedPetId() === params.petId) setSavedPetId(null);
      return { ok: true, status: 'deleted' };
    }
    if (txRes.status === 'deleted') {
      if (getSavedPetId() === params.petId) setSavedPetId(null);
      return { ok: true, status: 'deleted' };
    }
    return txRes;
  } catch (err) {
    console.warn('Gagal melepas pet:', err);
    return { ok: false, error: 'Gagal memproses pelepasan pet. Coba lagi ya.' };
  }
}

export async function cancelReleaseRequest(params: {
  petId: string;
  profile: PlayerProfile;
}): Promise<boolean> {
  const petRef = doc(db, 'pets', params.petId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(petRef);
      if (!snap.exists()) return;
      const pet = snap.data() as PetDoc;
      if (!pet.parentIds.includes(params.profile.id)) return;
      tx.update(petRef, {
        releaseVotes: [],
        updatedAt: serverTimestamp(),
      });
    });
    return true;
  } catch {
    return false;
  }
}

