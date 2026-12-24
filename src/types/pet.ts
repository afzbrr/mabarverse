import { Gender } from './game';

export type CatBreedId = 'oren' | 'putih' | 'hitam' | 'abu' | 'belang' | 'coklat';
export type PetCareMode = 'solo' | 'friend' | 'partner';
export type PetFoodId = 'ikan' | 'ayam' | 'susu' | 'snack';
export type PetAccessoryId = 'kalung' | 'pita' | 'topi' | 'kacamata';
export type PetDecorId = 'lampu' | 'tanaman' | 'garukan' | 'karpet';
export type PetActionKind =
  | 'idle'
  | 'eat'
  | 'bath'
  | 'play'
  | 'sleep'
  | 'pet'
  | 'lick'
  | 'yawn'
  | 'roll'
  | 'sit'
  | 'stretch'
  | 'scratch'
  | 'startled'
  | 'stalk';

export interface PetParentInfo {
  id: string;
  name: string;
  gender: Gender;
  avatarId: string;
  avatarColor: string;
  isOwner: boolean;
  joinedAt: number;
}

export interface PetLastAction {
  kind: PetActionKind;
  actorId: string;
  actorName: string;
  detail?: string;
  seq: number;
  at: number;
}

export interface PetDoc {
  id: string;
  inviteCode: string;
  name: string;
  breed: CatBreedId;
  careMode: PetCareMode;
  parentIds: string[];
  parents: Record<string, PetParentInfo>;
  hunger: number; // 0..100
  happiness: number; // 0..100
  cleanliness: number; // 0..100
  energy: number; // 0..100
  affection: number; // 0..infinity
  xp: number;
  level: number;
  isSleeping: boolean;
  lastBathAt: number;
  lastPetAt: number;
  lastAction?: PetLastAction | null;
  lastStatsAt: number;
  foodInventory: Record<string, number>;
  ownedAccessories: string[];
  equippedAccessory?: string | null;
  ownedDecor: string[];
  activeDecor: string[];
  releaseVotes?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PetLogDoc {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  message: string;
  createdAtMs: number;
  createdAt?: unknown;
}

export interface CatBreedMeta {
  id: CatBreedId;
  name: string;
  desc: string;
  furBase: string;
  furLight: string;
  furDark: string;
  stripeColor: string;
  earInner: string;
  noseColor: string;
  eyeColor: string;
  pawPad: string;
  bellyColor: string;
  pattern: 'tabby' | 'solid' | 'tuxedo' | 'blue' | 'calico' | 'chocolate';
}

export const CAT_BREEDS: CatBreedMeta[] = [
  {
    id: 'oren',
    name: 'Oren',
    desc: 'Ceria, manja & hobi makan',
    furBase: '#f59e42',
    furLight: '#ffd29d',
    furDark: '#c96a1c',
    stripeColor: '#b45309',
    earInner: '#fda4af',
    noseColor: '#fb7185',
    eyeColor: '#22c55e',
    pawPad: '#fda4af',
    bellyColor: '#fff1db',
    pattern: 'tabby',
  },
  {
    id: 'putih',
    name: 'Putih',
    desc: 'Anggun, bersih & lembut',
    furBase: '#f8fafc',
    furLight: '#ffffff',
    furDark: '#cbd5e1',
    stripeColor: '#e2e8f0',
    earInner: '#fbcfe8',
    noseColor: '#f472b6',
    eyeColor: '#38bdf8',
    pawPad: '#fbcfe8',
    bellyColor: '#ffffff',
    pattern: 'solid',
  },
  {
    id: 'hitam',
    name: 'Hitam',
    desc: 'Elegan, misterius & setia',
    furBase: '#27273a',
    furLight: '#4b4b6b',
    furDark: '#12121e',
    stripeColor: '#1a1a2b',
    earInner: '#f9a8d4',
    noseColor: '#fb7185',
    eyeColor: '#facc15',
    pawPad: '#64748b',
    bellyColor: '#f1f5f9',
    pattern: 'tuxedo',
  },
  {
    id: 'abu',
    name: 'Abu-abu',
    desc: 'Kalem, pintar & suka tidur',
    furBase: '#8e9aaf',
    furLight: '#cbd5e1',
    furDark: '#5b667a',
    stripeColor: '#64748b',
    earInner: '#fda4af',
    noseColor: '#fb7185',
    eyeColor: '#10b981',
    pawPad: '#f9a8d4',
    bellyColor: '#e2e8f0',
    pattern: 'blue',
  },
  {
    id: 'belang',
    name: 'Belang Tiga',
    desc: 'Unik, aktif & pembawa hoki',
    furBase: '#fff7ed',
    furLight: '#ffffff',
    furDark: '#e7e5e4',
    stripeColor: '#ea580c',
    earInner: '#fbcfe8',
    noseColor: '#f472b6',
    eyeColor: '#f59e0b',
    pawPad: '#fda4af',
    bellyColor: '#ffffff',
    pattern: 'calico',
  },
  {
    id: 'coklat',
    name: 'Coklat',
    desc: 'Bulat, hangat & super gemas',
    furBase: '#8c5a3c',
    furLight: '#c48f6e',
    furDark: '#593520',
    stripeColor: '#6e4228',
    earInner: '#f9a8d4',
    noseColor: '#f472b6',
    eyeColor: '#fbbf24',
    pawPad: '#e2a3b3',
    bellyColor: '#e9d3c0',
    pattern: 'chocolate',
  },
];

export interface PetFoodMeta {
  id: PetFoodId;
  name: string;
  emoji: string;
  price: number;
  hungerGain: number;
  happyGain: number;
  xpGain: number;
}

export const PET_FOODS: PetFoodMeta[] = [
  { id: 'susu', name: 'Susu', emoji: '🥛', price: 20, hungerGain: 16, happyGain: 6, xpGain: 8 },
  { id: 'snack', name: 'Snack', emoji: '🍪', price: 35, hungerGain: 22, happyGain: 14, xpGain: 12 },
  { id: 'ikan', name: 'Ikan', emoji: '🐟', price: 50, hungerGain: 34, happyGain: 10, xpGain: 16 },
  { id: 'ayam', name: 'Ayam', emoji: '🍗', price: 80, hungerGain: 48, happyGain: 16, xpGain: 24 },
];

export interface PetAccessoryMeta {
  id: PetAccessoryId;
  name: string;
  emoji: string;
  price: number;
  desc: string;
}

export const PET_ACCESSORIES: PetAccessoryMeta[] = [
  { id: 'kalung', name: 'Kalung Lonceng', emoji: '🔔', price: 120, desc: 'Kalung merah dengan lonceng emas' },
  { id: 'pita', name: 'Pita Pink', emoji: '🎀', price: 150, desc: 'Pita imut di telinga kucing' },
  { id: 'topi', name: 'Topi Rajut', emoji: '🎩', price: 220, desc: 'Topi mini lucu gaya bintang' },
  { id: 'kacamata', name: 'Kacamata Lucu', emoji: '🕶️', price: 260, desc: 'Kacamata bulat super kece' },
];

export interface PetDecorMeta {
  id: PetDecorId;
  name: string;
  emoji: string;
  price: number;
  desc: string;
}

export const PET_DECORS: PetDecorMeta[] = [
  { id: 'karpet', name: 'Karpet Awan', emoji: '☁️', price: 180, desc: 'Karpet empuk motif awan' },
  { id: 'tanaman', name: 'Tanaman Hias', emoji: '🪴', price: 200, desc: 'Pot monstera segar di sudut' },
  { id: 'garukan', name: 'Garukan Kucing', emoji: '🪵', price: 300, desc: 'Menara garuk mini 3D' },
  { id: 'lampu', name: 'Lampu Peri', emoji: '✨', price: 340, desc: 'Untaian lampu hangat berkelip' },
];

export const PET_BATH_COOLDOWN_MS = 60 * 1000; // 1 menit biar seru dicoba & gak spam
export const PET_ELUS_COOLDOWN_MS = 6 * 1000; // 6 detik anti spam
export const PET_XP_PER_LEVEL = 100;
export const PET_LEVEL_UP_COIN = 150;
export const MAX_PETS_PER_PLAYER = 6;

export function getBreedMeta(breed: CatBreedId): CatBreedMeta {
  return CAT_BREEDS.find((b) => b.id === breed) ?? CAT_BREEDS[0];
}
