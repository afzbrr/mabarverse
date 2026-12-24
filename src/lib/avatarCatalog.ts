import { Gender } from '../types/game';

export const SKIN_TONES = [
  { id: 0, label: 'Porselen', base: '#ffede0', shadow: '#f1c6ab', cheek: '#fb7185' },
  { id: 1, label: 'Cerah', base: '#ffe0c7', shadow: '#eab892', cheek: '#fb7185' },
  { id: 2, label: 'Langsat', base: '#f3c6a5', shadow: '#d49a73', cheek: '#f97316' },
  { id: 3, label: 'Sawo', base: '#e0a984', shadow: '#ba7d57', cheek: '#f43f5e' },
  { id: 4, label: 'Manis', base: '#c6865c', shadow: '#965d38', cheek: '#e11d48' },
  { id: 5, label: 'Eksotis', base: '#9e623f', shadow: '#704127', cheek: '#fb7185' },
] as const;

export const HAIR_STYLES = [
  { id: 0, label: 'Spiky' },
  { id: 1, label: 'Poni Samping' },
  { id: 2, label: 'Keriting' },
  { id: 3, label: 'Fluffy' },
  { id: 4, label: 'Undercut' },
  { id: 5, label: 'Messy Keren' },
  { id: 6, label: 'Panjang Lurus' },
  { id: 7, label: 'Bob Imut' },
  { id: 8, label: 'Kuncir Dua' },
  { id: 9, label: 'Cepol Atas' },
  { id: 10, label: 'Ponytail' },
  { id: 11, label: 'Bergelombang' },
] as const;

export const HAIR_COLORS = [
  { id: 0, label: 'Hitam', hex: '#1e1b2e', hi: '#524f7a' },
  { id: 1, label: 'Coklat', hex: '#5c2d16', hi: '#b4622d' },
  { id: 2, label: 'Pirang', hex: '#d97706', hi: '#fde68a' },
  { id: 3, label: 'Merah', hex: '#b91c1c', hi: '#fb7185' },
  { id: 4, label: 'Biru', hex: '#1d4ed8', hi: '#60a5fa' },
  { id: 5, label: 'Pink', hex: '#be185d', hi: '#f9a8d4' },
  { id: 6, label: 'Ungu', hex: '#6d28d9', hi: '#c4b5fd' },
  { id: 7, label: 'Putih', hex: '#cbd5e1', hi: '#ffffff' },
] as const;

export const EYE_STYLES = [
  { id: 0, label: 'Bulat' },
  { id: 1, label: 'Berkilau' },
  { id: 2, label: 'Bintang' },
  { id: 3, label: 'Senyum' },
  { id: 4, label: 'Kedip' },
  { id: 5, label: 'Keren' },
] as const;

export const EYE_COLORS = [
  { id: 0, label: 'Coklat', hex: '#78350f', light: '#d97706' },
  { id: 1, label: 'Hitam', hex: '#1e1b4b', light: '#6366f1' },
  { id: 2, label: 'Biru', hex: '#0369a1', light: '#38bdf8' },
  { id: 3, label: 'Hijau', hex: '#047857', light: '#34d399' },
  { id: 4, label: 'Ungu', hex: '#6d28d9', light: '#c084fc' },
  { id: 5, label: 'Pink', hex: '#be185d', light: '#f472b6' },
  { id: 6, label: 'Emas', hex: '#b45309', light: '#facc15' },
] as const;

export const BROW_STYLES = [
  { id: 0, label: 'Natural' },
  { id: 1, label: 'Tegas' },
  { id: 2, label: 'Imut' },
  { id: 3, label: 'Naik' },
] as const;

export const MOUTH_STYLES = [
  { id: 0, label: 'Senyum' },
  { id: 1, label: 'Ketawa' },
  { id: 2, label: 'Kedip' },
  { id: 3, label: 'Datar' },
] as const;

export const OUTFIT_STYLES = [
  { id: 0, label: 'Kaos' },
  { id: 1, label: 'Hoodie' },
  { id: 2, label: 'Jaket' },
  { id: 3, label: 'Kemeja' },
  { id: 4, label: 'Dress' },
] as const;

export const OUTFIT_COLORS = [
  { id: 0, label: 'Ungu', hex: '#7c3aed', accent: '#ede9fe' },
  { id: 1, label: 'Pink', hex: '#ec4899', accent: '#fce7f3' },
  { id: 2, label: 'Biru', hex: '#0284c7', accent: '#e0f2fe' },
  { id: 3, label: 'Hijau', hex: '#059669', accent: '#d1fae5' },
  { id: 4, label: 'Oranye', hex: '#ea580c', accent: '#ffedd5' },
  { id: 5, label: 'Kuning', hex: '#eab308', accent: '#fef9c3' },
  { id: 6, label: 'Merah', hex: '#e11d48', accent: '#ffe4e6' },
  { id: 7, label: 'Hitam', hex: '#1e293b', accent: '#cbd5e1' },
] as const;

export const ACCESSORY_STYLES = [
  { id: 0, label: 'Polos' },
  { id: 1, label: 'Topi' },
  { id: 2, label: 'Kacamata' },
  { id: 3, label: 'Headphone' },
  { id: 4, label: 'Bando' },
  { id: 5, label: 'Anting' },
  { id: 6, label: 'Masker Dagu' },
  { id: 7, label: 'Pita' },
  { id: 8, label: 'Pegang Bunga' },
] as const;

export const BG_STYLES = [
  { id: 0, label: 'Gradasi' },
  { id: 1, label: 'Bintang' },
  { id: 2, label: 'Jejak Kaki' },
  { id: 3, label: 'Pemandangan' },
] as const;

export const BG_PALETTES = [
  { id: 0, label: 'Galaxy', from: '#8b5cf6', mid: '#ec4899', to: '#1e1b4b' },
  { id: 1, label: 'Sunset', from: '#f97316', mid: '#f43f5e', to: '#4c1d95' },
  { id: 2, label: 'Langit', from: '#38bdf8', mid: '#818cf8', to: '#1e3a8a' },
  { id: 3, label: 'Mint', from: '#34d399', mid: '#06b6d4', to: '#064e3b' },
  { id: 4, label: 'Sakura', from: '#fbcfe8', mid: '#f472b6', to: '#831843' },
  { id: 5, label: 'Emas', from: '#fde68a', mid: '#f59e0b', to: '#78350f' },
  { id: 6, label: 'Berry', from: '#c084fc', mid: '#9333ea', to: '#1e1b4b' },
  { id: 7, label: 'Malam', from: '#312e81', mid: '#1e1b4b', to: '#090418' },
] as const;

export type BorderCategory =
  | 'Semua'
  | 'Owner'
  | '3D'
  | 'Elegant'
  | 'Lucu'
  | 'Cewe'
  | 'Cowo'
  | 'Game'
  | 'Hero'
  | 'Couple'
  | 'Event';

export interface BorderStyleItem {
  id: number;
  label: string;
  category: Exclude<BorderCategory, 'Semua'>;
  subtitle: string;
  accent: string;
  aura: string;
  tag?: 'OWNER' | 'COWO' | 'CEWE';
  ownerOnly?: boolean;
}

export const BORDER_CATEGORIES: ReadonlyArray<BorderCategory> = [
  'Semua',
  'Owner',
  '3D',
  'Cowo',
  'Cewe',
  'Lucu',
  'Game',
  'Hero',
  'Couple',
  'Elegant',
  'Event',
];

// 36 handcrafted glossy 3D metallic borders (0..35 fits cleanly in 1 base36 char so Firestore avatarId stays 18 chars!)
export const BORDER_STYLES: ReadonlyArray<BorderStyleItem> = [
  { id: 0, label: 'ELEGANT GOLD', category: 'Elegant', subtitle: 'Elegant', accent: '#facc15', aura: 'rgba(250,204,21,0.32)' },
  { id: 1, label: 'ELEGANT BLACK', category: 'Elegant', subtitle: 'Elegant', accent: '#94a3b8', aura: 'rgba(148,163,184,0.28)' },
  { id: 2, label: 'AESTHETIC SAGE', category: 'Elegant', subtitle: 'Aesthetic', accent: '#86efac', aura: 'rgba(134,239,172,0.26)' },
  { id: 3, label: 'AESTHETIC PINK', category: 'Elegant', subtitle: 'Aesthetic', accent: '#f9a8d4', aura: 'rgba(249,168,212,0.32)' },
  { id: 4, label: 'AESTHETIC BLUE', category: 'Elegant', subtitle: 'Aesthetic', accent: '#7dd3fc', aura: 'rgba(125,211,252,0.30)' },
  { id: 5, label: 'KUCING PITA PINK', category: 'Cewe', subtitle: 'Untuk Cewe', accent: '#f472b6', aura: 'rgba(244,114,182,0.38)', tag: 'CEWE' },
  { id: 6, label: 'SAKURA PINK', category: 'Cewe', subtitle: 'Untuk Cewe', accent: '#fda4af', aura: 'rgba(253,164,175,0.36)', tag: 'CEWE' },
  { id: 7, label: 'LUCU BEAR', category: 'Lucu', subtitle: 'Lucu', accent: '#fbbf24', aura: 'rgba(251,191,36,0.30)' },
  { id: 8, label: 'LUCU CAT', category: 'Lucu', subtitle: 'Lucu', accent: '#f472b6', aura: 'rgba(244,114,182,0.32)' },
  { id: 9, label: 'LUCU BUNNY', category: 'Lucu', subtitle: 'Lucu', accent: '#f9a8d4', aura: 'rgba(249,168,212,0.30)' },
  { id: 10, label: 'UNGU KAWAII', category: 'Lucu', subtitle: 'Toko 3D', accent: '#c084fc', aura: 'rgba(192,132,252,0.36)' },
  { id: 11, label: 'PINKY CANDY', category: 'Lucu', subtitle: 'Toko 3D', accent: '#f9a8d4', aura: 'rgba(244,114,182,0.32)' },
  { id: 12, label: 'ROCKSTAR GUITAR', category: 'Cowo', subtitle: 'Musik', accent: '#fb923c', aura: 'rgba(249,115,22,0.38)' },
  { id: 13, label: 'PINK ROCKSTAR', category: 'Cewe', subtitle: 'Musik', accent: '#f472b6', aura: 'rgba(236,72,153,0.36)' },
  { id: 14, label: 'SAMURAI SHOGUN', category: 'Cowo', subtitle: 'Untuk Cowo', accent: '#f87171', aura: 'rgba(239,68,68,0.38)', tag: 'COWO' },
  { id: 15, label: 'ELANG EMAS', category: 'Cowo', subtitle: 'Untuk Cowo', accent: '#fbbf24', aura: 'rgba(250,204,21,0.40)', tag: 'COWO' },
  { id: 16, label: 'PETIR STORM', category: 'Cowo', subtitle: 'Untuk Cowo', accent: '#38bdf8', aura: 'rgba(56,189,248,0.40)', tag: 'COWO' },
  { id: 17, label: 'GAMERS PRO', category: 'Game', subtitle: 'Gamers', accent: '#fb923c', aura: 'rgba(239,68,68,0.38)' },
  { id: 18, label: 'GAMERS NEON', category: 'Game', subtitle: 'Gamers', accent: '#2dd4bf', aura: 'rgba(45,212,191,0.38)' },
  { id: 19, label: 'E-SPORT', category: 'Game', subtitle: 'Game', accent: '#e879f9', aura: 'rgba(217,70,239,0.40)' },
  { id: 20, label: 'CYBER BLUE 3D', category: '3D', subtitle: 'Toko 3D', accent: '#22d3ee', aura: 'rgba(34,211,238,0.42)' },
  { id: 21, label: 'SULTAN', category: '3D', subtitle: 'Toko 3D', accent: '#facc15', aura: 'rgba(250,204,21,0.42)' },
  { id: 22, label: 'API PHOENIX 3D', category: '3D', subtitle: 'Toko 3D', accent: '#f97316', aura: 'rgba(239,68,68,0.42)' },
  { id: 23, label: 'NAGA', category: '3D', subtitle: 'Toko 3D', accent: '#4ade80', aura: 'rgba(74,222,128,0.38)' },
  { id: 24, label: 'KRISTAL ES 3D', category: '3D', subtitle: 'Toko 3D', accent: '#7dd3fc', aura: 'rgba(56,189,248,0.38)' },
  { id: 25, label: 'LUAR ANGKASA', category: '3D', subtitle: 'Toko 3D', accent: '#818cf8', aura: 'rgba(129,140,248,0.40)' },
  { id: 26, label: 'AURORA BOREALIS', category: '3D', subtitle: 'Toko 3D', accent: '#2dd4bf', aura: 'rgba(167,139,250,0.40)' },
  { id: 27, label: 'LEGENDA', category: '3D', subtitle: 'Prestasi', accent: '#fbbf24', aura: 'rgba(251,191,36,0.42)' },
  { id: 28, label: 'BATMAN', category: 'Hero', subtitle: 'Superhero', accent: '#eab308', aura: 'rgba(234,179,8,0.34)' },
  { id: 29, label: 'IRONMAN', category: 'Hero', subtitle: 'Superhero', accent: '#fb923c', aura: 'rgba(249,115,22,0.38)' },
  { id: 30, label: 'COUPLE KING', category: 'Couple', subtitle: 'Untuk Cowo', accent: '#60a5fa', aura: 'rgba(96,165,250,0.38)', tag: 'COWO' },
  { id: 31, label: 'COUPLE QUEEN', category: 'Couple', subtitle: 'Untuk Cewe', accent: '#f472b6', aura: 'rgba(244,114,182,0.38)', tag: 'CEWE' },
  { id: 32, label: 'GARUDA NUSANTARA', category: 'Event', subtitle: 'Hari Besar', accent: '#f87171', aura: 'rgba(239,68,68,0.36)' },
  { id: 33, label: 'LEBARAN', category: 'Event', subtitle: 'Hari Besar', accent: '#84cc16', aura: 'rgba(132,204,22,0.36)' },
  { id: 34, label: 'FAIZ SPIDERMAN', category: 'Owner', subtitle: 'Owner', accent: '#3b82f6', aura: 'rgba(59,130,246,0.46)', tag: 'OWNER', ownerOnly: true },
  { id: 35, label: 'FAIZ GANTENG', category: 'Owner', subtitle: 'Owner', accent: '#fbbf24', aura: 'rgba(251,191,36,0.46)', tag: 'OWNER', ownerOnly: true },
];

export function isOwnerOnlyBorder(borderId: number): boolean {
  return BORDER_STYLES.some((b) => b.id === borderId && b.ownerOnly);
}

export function getAvailableBorders(isOwner: boolean): ReadonlyArray<BorderStyleItem> {
  return isOwner ? BORDER_STYLES : BORDER_STYLES.filter((b) => !b.ownerOnly);
}

export function parseSpecialOwnerAvatar(
  avatarId: string | undefined | null
): { kind: 'spidey' | 'owner'; borderStyle: number } | null {
  if (!avatarId) return null;
  if (avatarId === 'om_spidey') return { kind: 'spidey', borderStyle: 34 };
  if (avatarId.startsWith('om_spidey_')) {
    const num = Number.parseInt(avatarId.slice('om_spidey_'.length), 10);
    // Seamlessly upgrade previous owner border ID 10 -> 34
    const resolved = num === 10 ? 34 : num === 11 ? 35 : num;
    return {
      kind: 'spidey',
      borderStyle: Number.isFinite(resolved) ? clampInt(resolved, BORDER_STYLES.length - 1) : 34,
    };
  }
  if (avatarId === 'om_owner') return { kind: 'owner', borderStyle: 35 };
  if (avatarId.startsWith('om_owner_')) {
    const num = Number.parseInt(avatarId.slice('om_owner_'.length), 10);
    const resolved = num === 10 ? 34 : num === 11 ? 35 : num;
    return {
      kind: 'owner',
      borderStyle: Number.isFinite(resolved) ? clampInt(resolved, BORDER_STYLES.length - 1) : 35,
    };
  }
  return null;
}

export function encodeSpecialOwnerAvatar(
  kind: 'spidey' | 'owner',
  borderStyle: number
): string {
  const safeBorder = clampInt(borderStyle, BORDER_STYLES.length - 1);
  return `om_${kind}_${safeBorder}`;
}

export function resolveEffectiveBorderStyle(
  avatarId: string | undefined | null,
  gender: Gender,
  isOwner: boolean
): number {
  const special = parseSpecialOwnerAvatar(avatarId);
  if (special) {
    if (!isOwner) return 0;
    return special.borderStyle;
  }
  const cfg = resolveAvatarConfig(avatarId, gender, isOwner);
  return cfg.borderStyle ?? 0;
}

export function setBorderOnAvatarId(
  avatarId: string | undefined | null,
  gender: Gender,
  borderStyle: number,
  isOwner = false
): string {
  const safeBorder =
    !isOwner && isOwnerOnlyBorder(borderStyle)
      ? 0
      : clampInt(borderStyle, BORDER_STYLES.length - 1);
  const special = parseSpecialOwnerAvatar(avatarId);
  if (special && isOwner) {
    return encodeSpecialOwnerAvatar(special.kind, safeBorder);
  }
  const cfg = resolveAvatarConfig(avatarId, gender, isOwner);
  return encodeAvatarConfig({ ...cfg, borderStyle: safeBorder });
}

export interface ChibiAvatarConfig {
  gender: Gender;
  skin: number;
  hairStyle: number;
  hairColor: number;
  eyeStyle: number;
  eyeColor: number;
  browStyle: number;
  mouthStyle: number;
  blush: boolean;
  outfitStyle: number;
  outfitColor: number;
  accessory: number;
  accessoryColor: number;
  bgStyle: number;
  bgPalette: number;
  borderStyle: number;
}

export interface AvatarPresetItem {
  id: string;
  label: string;
  gender: Gender;
  config: ChibiAvatarConfig;
}

const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';

function clampInt(val: number, max: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(max, Math.round(val)));
}

// Encodes any custom chibi config into a compact 18-character string (fits existing Firestore avatarId <= 24 chars!)
export function encodeAvatarConfig(cfg: ChibiAvatarConfig): string {
  const digits = [
    cfg.gender === 'female' ? 1 : 0,
    clampInt(cfg.skin, SKIN_TONES.length - 1),
    clampInt(cfg.hairStyle, HAIR_STYLES.length - 1),
    clampInt(cfg.hairColor, HAIR_COLORS.length - 1),
    clampInt(cfg.eyeStyle, EYE_STYLES.length - 1),
    clampInt(cfg.eyeColor, EYE_COLORS.length - 1),
    0, // browStyle normalized to natural eyebrow
    0, // mouthStyle normalized to smile
    cfg.blush ? 1 : 0,
    clampInt(cfg.outfitStyle, OUTFIT_STYLES.length - 1),
    clampInt(cfg.outfitColor, OUTFIT_COLORS.length - 1),
    clampInt(cfg.accessory, ACCESSORY_STYLES.length - 1),
    clampInt(cfg.accessoryColor, OUTFIT_COLORS.length - 1),
    clampInt(cfg.bgStyle, BG_STYLES.length - 1),
    clampInt(cfg.bgPalette, BG_PALETTES.length - 1),
    clampInt(cfg.borderStyle ?? 0, BORDER_STYLES.length - 1),
  ];
  return 'c_' + digits.map((d) => B36[d] ?? '0').join('');
}

export function decodeAvatarConfig(avatarId: string | undefined | null, fallbackGender: Gender): ChibiAvatarConfig | null {
  if (!avatarId || !avatarId.startsWith('c_') || avatarId.length < 17) return null;
  const s = avatarId.slice(2);
  const g = (i: number, max: number) => {
    if (i >= s.length) return 0;
    const idx = B36.indexOf(s[i] ?? '0');
    return clampInt(idx < 0 ? 0 : idx, max);
  };
  return {
    gender: g(0, 1) === 1 ? 'female' : fallbackGender === 'female' && s[0] !== '0' ? 'female' : 'male',
    skin: g(1, SKIN_TONES.length - 1),
    hairStyle: g(2, HAIR_STYLES.length - 1),
    hairColor: g(3, HAIR_COLORS.length - 1),
    eyeStyle: g(4, EYE_STYLES.length - 1),
    eyeColor: 1,
    browStyle: 0,
    mouthStyle: 0,
    blush: g(8, 1) === 1,
    outfitStyle: g(9, OUTFIT_STYLES.length - 1),
    outfitColor: g(10, OUTFIT_COLORS.length - 1),
    accessory: g(11, ACCESSORY_STYLES.length - 1),
    accessoryColor: g(12, OUTFIT_COLORS.length - 1),
    bgStyle: g(13, BG_STYLES.length - 1),
    bgPalette: g(14, BG_PALETTES.length - 1),
    borderStyle: g(15, BORDER_STYLES.length - 1),
  };
}

// 10 Stylish 3D Chibi Male Starter Presets (topi, kacamata, hoodie, kemeja, headphone + glossy 3D borders)
export const MALE_AVATAR_PRESETS: AvatarPresetItem[] = [
  { id: 'cm1', label: 'Raka', gender: 'male', config: { gender: 'male', skin: 1, hairStyle: 0, hairColor: 0, eyeStyle: 1, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 1, outfitColor: 2, accessory: 3, accessoryColor: 6, bgStyle: 1, bgPalette: 2, borderStyle: 20 } },
  { id: 'cm2', label: 'Dito', gender: 'male', config: { gender: 'male', skin: 2, hairStyle: 1, hairColor: 1, eyeStyle: 5, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: false, outfitStyle: 3, outfitColor: 4, accessory: 2, accessoryColor: 7, bgStyle: 0, bgPalette: 1, borderStyle: 12 } },
  { id: 'cm3', label: 'Kiki', gender: 'male', config: { gender: 'male', skin: 0, hairStyle: 3, hairColor: 6, eyeStyle: 2, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 1, outfitColor: 0, accessory: 1, accessoryColor: 2, bgStyle: 1, bgPalette: 0, borderStyle: 25 } },
  { id: 'cm4', label: 'Zaki', gender: 'male', config: { gender: 'male', skin: 4, hairStyle: 2, hairColor: 0, eyeStyle: 4, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: false, outfitStyle: 3, outfitColor: 3, accessory: 2, accessoryColor: 7, bgStyle: 3, bgPalette: 3, borderStyle: 18 } },
  { id: 'cm5', label: 'Bimo', gender: 'male', config: { gender: 'male', skin: 1, hairStyle: 5, hairColor: 1, eyeStyle: 0, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 3, outfitColor: 6, accessory: 1, accessoryColor: 7, bgStyle: 2, bgPalette: 4, borderStyle: 17 } },
  { id: 'cm6', label: 'Leo', gender: 'male', config: { gender: 'male', skin: 0, hairStyle: 4, hairColor: 2, eyeStyle: 3, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 1, outfitColor: 5, accessory: 1, accessoryColor: 0, bgStyle: 3, bgPalette: 5, borderStyle: 15 } },
  { id: 'cm7', label: 'Aji', gender: 'male', config: { gender: 'male', skin: 5, hairStyle: 4, hairColor: 7, eyeStyle: 5, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: false, outfitStyle: 1, outfitColor: 7, accessory: 3, accessoryColor: 2, bgStyle: 1, bgPalette: 7, borderStyle: 16 } },
  { id: 'cm8', label: 'Tama', gender: 'male', config: { gender: 'male', skin: 2, hairStyle: 7, hairColor: 4, eyeStyle: 1, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 3, outfitColor: 2, accessory: 3, accessoryColor: 4, bgStyle: 2, bgPalette: 2, borderStyle: 24 } },
  { id: 'cm9', label: 'Nando', gender: 'male', config: { gender: 'male', skin: 3, hairStyle: 5, hairColor: 3, eyeStyle: 4, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: false, outfitStyle: 2, outfitColor: 6, accessory: 2, accessoryColor: 0, bgStyle: 0, bgPalette: 1, borderStyle: 14 } },
  { id: 'cm10', label: 'Gilang', gender: 'male', config: { gender: 'male', skin: 1, hairStyle: 1, hairColor: 0, eyeStyle: 0, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 3, outfitColor: 7, accessory: 0, accessoryColor: 5, bgStyle: 1, bgPalette: 6, borderStyle: 21 } },
];

// 10 Cute 3D Chibi Female Starter Presets (topi pink, pita, pegang bunga + glossy 3D borders)
export const FEMALE_AVATAR_PRESETS: AvatarPresetItem[] = [
  { id: 'cf1', label: 'Salsa', gender: 'female', config: { gender: 'female', skin: 0, hairStyle: 6, hairColor: 6, eyeStyle: 1, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 4, outfitColor: 1, accessory: 1, accessoryColor: 1, bgStyle: 2, bgPalette: 4, borderStyle: 5 } },
  { id: 'cf2', label: 'Nia', gender: 'female', config: { gender: 'female', skin: 1, hairStyle: 7, hairColor: 1, eyeStyle: 4, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 4, outfitColor: 0, accessory: 7, accessoryColor: 1, bgStyle: 1, bgPalette: 2, borderStyle: 8 } },
  { id: 'cf3', label: 'Caca', gender: 'female', config: { gender: 'female', skin: 0, hairStyle: 8, hairColor: 5, eyeStyle: 2, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 4, outfitColor: 1, accessory: 8, accessoryColor: 1, bgStyle: 3, bgPalette: 4, borderStyle: 6 } },
  { id: 'cf4', label: 'Mila', gender: 'female', config: { gender: 'female', skin: 3, hairStyle: 10, hairColor: 0, eyeStyle: 3, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 2, outfitColor: 3, accessory: 7, accessoryColor: 5, bgStyle: 3, bgPalette: 3, borderStyle: 2 } },
  { id: 'cf5', label: 'Vivi', gender: 'female', config: { gender: 'female', skin: 0, hairStyle: 11, hairColor: 2, eyeStyle: 0, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 3, outfitColor: 5, accessory: 8, accessoryColor: 6, bgStyle: 3, bgPalette: 5, borderStyle: 7 } },
  { id: 'cf6', label: 'Kyla', gender: 'female', config: { gender: 'female', skin: 2, hairStyle: 6, hairColor: 4, eyeStyle: 5, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 1, outfitColor: 1, accessory: 1, accessoryColor: 1, bgStyle: 1, bgPalette: 0, borderStyle: 10 } },
  { id: 'cf7', label: 'Lulu', gender: 'female', config: { gender: 'female', skin: 1, hairStyle: 9, hairColor: 3, eyeStyle: 1, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 0, outfitColor: 6, accessory: 4, accessoryColor: 1, bgStyle: 2, bgPalette: 1, borderStyle: 9 } },
  { id: 'cf8', label: 'Riri', gender: 'female', config: { gender: 'female', skin: 4, hairStyle: 9, hairColor: 6, eyeStyle: 4, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 4, outfitColor: 4, accessory: 5, accessoryColor: 5, bgStyle: 0, bgPalette: 6, borderStyle: 13 } },
  { id: 'cf9', label: 'Putri', gender: 'female', config: { gender: 'female', skin: 0, hairStyle: 11, hairColor: 7, eyeStyle: 1, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 4, outfitColor: 2, accessory: 8, accessoryColor: 5, bgStyle: 1, bgPalette: 4, borderStyle: 11 } },
  { id: 'cf10', label: 'Bella', gender: 'female', config: { gender: 'female', skin: 5, hairStyle: 8, hairColor: 0, eyeStyle: 2, eyeColor: 1, browStyle: 0, mouthStyle: 0, blush: true, outfitStyle: 2, outfitColor: 5, accessory: 3, accessoryColor: 1, bgStyle: 1, bgPalette: 0, borderStyle: 31 } },
];

export const OWNER_AVATAR_PRESETS: ReadonlyArray<{
  id: string;
  kind: 'spidey' | 'owner';
  label: string;
  subtitle: string;
  defaultBorder: number;
  bgColor: string;
}> = [
  {
    id: 'om_spidey_34',
    kind: 'spidey',
    label: 'Spider-Man',
    subtitle: 'Edisi Owner',
    defaultBorder: 34,
    bgColor: '#dc2626',
  },
  {
    id: 'om_owner_35',
    kind: 'owner',
    label: 'Raja Owner',
    subtitle: 'Tema Faiz',
    defaultBorder: 35,
    bgColor: '#f59e0b',
  },
];

export const ALL_AVATAR_PRESETS: AvatarPresetItem[] = [
  ...MALE_AVATAR_PRESETS,
  ...FEMALE_AVATAR_PRESETS,
];

// Graceful fallback mapping for legacy simple IDs ('m1'..'m8', 'f1'..'f8') so old history looks great
const LEGACY_MAP: Record<string, string> = {
  m1: 'cm1', m2: 'cm2', m3: 'cm3', m4: 'cm4', m5: 'cm5', m6: 'cm6', m7: 'cm7', m8: 'cm8',
  f1: 'cf1', f2: 'cf2', f3: 'cf3', f4: 'cf4', f5: 'cf5', f6: 'cf6', f7: 'cf7', f8: 'cf8',
};

export function getAvatarsByGender(gender: Gender): AvatarPresetItem[] {
  return gender === 'female' ? FEMALE_AVATAR_PRESETS : MALE_AVATAR_PRESETS;
}

export function getDefaultAvatarId(gender: Gender): string {
  return gender === 'female' ? 'cf1' : 'cm1';
}

export function resolveAvatarConfig(
  avatarId: string | undefined | null,
  gender: Gender,
  isOwner = false
): ChibiAvatarConfig {
  const clampBorder = (b: number) => (!isOwner && isOwnerOnlyBorder(b) ? 0 : b);

  const decoded = decodeAvatarConfig(avatarId, gender);
  if (decoded) {
    return {
      ...decoded,
      eyeColor: 1,
      browStyle: 0,
      mouthStyle: 0,
      borderStyle: clampBorder(decoded.borderStyle ?? 0),
    };
  }

  if (avatarId) {
    const direct = ALL_AVATAR_PRESETS.find((a) => a.id === avatarId);
    if (direct) {
      return {
        ...direct.config,
        eyeColor: 1,
        browStyle: 0,
        mouthStyle: 0,
        borderStyle: clampBorder(direct.config.borderStyle ?? 0),
      };
    }
    const mappedId = LEGACY_MAP[avatarId];
    if (mappedId) {
      const mapped = ALL_AVATAR_PRESETS.find((a) => a.id === mappedId);
      if (mapped) {
        return {
          ...mapped.config,
          eyeColor: 1,
          browStyle: 0,
          mouthStyle: 0,
          borderStyle: clampBorder(mapped.config.borderStyle ?? 0),
        };
      }
    }
  }
  const base = (gender === 'female' ? FEMALE_AVATAR_PRESETS[0] : MALE_AVATAR_PRESETS[0]).config;
  return { ...base, eyeColor: 1, browStyle: 0, mouthStyle: 0 };
}

export function generateRandomAvatarConfig(gender: Gender, isOwner = false): ChibiAvatarConfig {
  const pick = (n: number) => Math.floor(Math.random() * n);
  const maleHairs = [0, 1, 2, 3, 4, 5, 7];
  const femaleHairs = [6, 7, 8, 9, 10, 11];
  const hairPool = gender === 'female' ? femaleHairs : maleHairs;
  const outfitPool = gender === 'female' ? [0, 1, 2, 3, 4] : [0, 1, 2, 3];
  const borderPool = getAvailableBorders(isOwner);
  return {
    gender,
    skin: pick(SKIN_TONES.length),
    hairStyle: hairPool[pick(hairPool.length)],
    hairColor: pick(HAIR_COLORS.length),
    eyeStyle: pick(EYE_STYLES.length),
    eyeColor: 1, // Mata hitam saja
    browStyle: 0, // Alis biasa natural
    mouthStyle: 0, // Senyum saja
    blush: Math.random() > 0.28,
    outfitStyle: outfitPool[pick(outfitPool.length)],
    outfitColor: pick(OUTFIT_COLORS.length),
    accessory: pick(ACCESSORY_STYLES.length),
    accessoryColor: pick(OUTFIT_COLORS.length),
    bgStyle: pick(BG_STYLES.length),
    bgPalette: pick(BG_PALETTES.length),
    borderStyle: borderPool[pick(borderPool.length)]?.id ?? 0,
  };
}

export function isNewChibiAvatarId(avatarId: string | undefined | null): boolean {
  if (!avatarId) return false;
  return (
    avatarId.startsWith('c_') ||
    avatarId.startsWith('cm') ||
    avatarId.startsWith('cf') ||
    avatarId.startsWith('om_')
  );
}
