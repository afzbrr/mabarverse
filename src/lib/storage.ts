import { Gender, PlayerProfile } from '../types/game';

const PROFILE_KEY = 'mabarverse_profile_v1';
const OWNER_LOCK_KEY = 'mabarverse_owner_verified_v1';

export const CLAIM_COOLDOWN_MS = 60 * 60 * 1000; // 1 jam
export const CLAIM_AMOUNT = 500;
export const WELCOME_BONUS = 1000;
export const FREE_WIN_BONUS = 100;

export function generatePlayerId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let rand = '';
  const arr = new Uint8Array(12);
  crypto.getRandomValues(arr);
  for (let i = 0; i < arr.length; i++) {
    rand += chars[arr[i] % chars.length];
  }
  return `mv_${rand}`;
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const arr = new Uint8Array(6);
  crypto.getRandomValues(arr);
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[arr[i] % chars.length];
  }
  return code;
}

export function isOwnerLockedOnDevice(): boolean {
  try {
    return localStorage.getItem(OWNER_LOCK_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setOwnerLockedOnDevice(locked: boolean): void {
  try {
    if (locked) {
      localStorage.setItem(OWNER_LOCK_KEY, 'true');
    } else {
      localStorage.removeItem(OWNER_LOCK_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function loadProfile(): PlayerProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    if (!parsed.id || !parsed.name || !parsed.gender) return null;
    const isOwner = Boolean(parsed.isOwner) && isOwnerLockedOnDevice();
    const coins =
      typeof parsed.coins === 'number' && Number.isFinite(parsed.coins)
        ? Math.max(0, Math.floor(parsed.coins))
        : WELCOME_BONUS;
    return {
      id: parsed.id,
      name: String(parsed.name).slice(0, 20),
      username: typeof parsed.username === 'string' && parsed.username.trim() ? parsed.username.trim().toLowerCase() : undefined,
      gender: parsed.gender === 'female' ? 'female' : 'male',
      avatarId: typeof parsed.avatarId === 'string' && parsed.avatarId.trim() ? parsed.avatarId : undefined,
      avatarColor: typeof parsed.avatarColor === 'string' ? parsed.avatarColor : '#8b5cf6',
      coins,
      highestCoins:
        typeof parsed.highestCoins === 'number' && Number.isFinite(parsed.highestCoins)
          ? Math.max(coins, Math.floor(parsed.highestCoins))
          : coins,
      gamesPlayed:
        typeof parsed.gamesPlayed === 'number' && Number.isFinite(parsed.gamesPlayed)
          ? Math.max(0, Math.floor(parsed.gamesPlayed))
          : 0,
      gamesWon:
        typeof parsed.gamesWon === 'number' && Number.isFinite(parsed.gamesWon)
          ? Math.max(0, Math.floor(parsed.gamesWon))
          : 0,
      isOwner,
      lastClaimAt: typeof parsed.lastClaimAt === 'number' ? parsed.lastClaimAt : 0,
      musicEnabled: parsed.musicEnabled !== false,
    };
  } catch {
    return null;
  }
}

export function needsAvatarMigration(profile: PlayerProfile | null): boolean {
  if (!profile) return false;
  const id = profile.avatarId?.trim() ?? '';
  if (!id) return true;
  return !(id.startsWith('c_') || id.startsWith('cm') || id.startsWith('cf'));
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function createInitialProfile(params: {
  name: string;
  username?: string;
  gender: Gender;
  avatarId: string;
  avatarColor: string;
  isOwner: boolean;
}): PlayerProfile {
  if (params.isOwner) {
    setOwnerLockedOnDevice(true);
  }
  const cleanUser = (params.username || params.name)
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 16);
  const profile: PlayerProfile = {
    id: generatePlayerId(),
    name: params.name.trim().slice(0, 20),
    username: cleanUser.length >= 3 ? cleanUser : undefined,
    gender: params.gender,
    avatarId: params.avatarId,
    avatarColor: params.avatarColor,
    coins: WELCOME_BONUS,
    highestCoins: WELCOME_BONUS,
    gamesPlayed: 0,
    gamesWon: 0,
    isOwner: params.isOwner,
    lastClaimAt: 0,
    musicEnabled: true,
  };
  saveProfile(profile);
  return profile;
}

export function getClaimRemainingMs(profile: PlayerProfile): number {
  if (!profile.lastClaimAt) return 0;
  return Math.max(0, CLAIM_COOLDOWN_MS - (Date.now() - profile.lastClaimAt));
}

export function formatRemainingTime(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
