export type GameId = 'ludo' | 'ular_tangga' | 'uno' | 'gartic' | 'monopoli';
export type Gender = 'male' | 'female';
export type LudoColor = 'red' | 'green' | 'yellow' | 'blue';
export type RoomStatus = 'waiting' | 'playing' | 'finished';

export interface PlayerProfile {
  id: string;
  name: string;
  gender: Gender;
  avatarColor: string;
  coins: number;
  isOwner: boolean;
  lastClaimAt: number;
  musicEnabled: boolean;
}

export interface RoomSeat {
  id: string;
  name: string;
  gender: Gender;
  avatarColor: string;
  isOwner: boolean;
  color: LudoColor;
  joinedAt: number;
}

export interface LudoLastMove {
  playerId: string;
  color: LudoColor;
  pawnIndex: number;
  from: number;
  to: number;
  capturedPlayerId: string | null;
  capturedColor: LudoColor | null;
  capturedPawn: number | null;
  rolledSix: boolean;
  note: string;
  seq: number;
}

export interface LudoState {
  turnOrder: string[];
  turnIndex: number;
  diceValue: number | null;
  diceSeq: number;
  phase: 'roll' | 'move' | 'finished';
  consecutiveSixes: number;
  positions: Record<string, number[]>;
  lastMove: LudoLastMove | null;
  winnerId: string | null;
  winnerName: string | null;
}

export interface RoomDoc {
  id: string;
  game: GameId;
  hostId: string;
  status: RoomStatus;
  maxPlayers: number;
  bet: number;
  pot: number;
  playerIds: string[];
  seats: Record<string, RoomSeat>;
  ludo: LudoState | null;
  winnerId: string | null;
  winnerName: string | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatReplyRef {
  id: string;
  senderName: string;
  text: string;
}

export interface ChatMessageDoc {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatarColor: string;
  senderGender: Gender;
  senderIsOwner: boolean;
  text: string;
  isBigEmoji: boolean;
  replyTo?: ChatReplyRef | null;
  reactions: Record<string, string[]>;
  createdAt?: unknown;
}

export interface GameCatalogItem {
  id: GameId;
  name: string;
  subtitle: string;
  minPlayers: number;
  maxPlayers: number;
  image: string;
  accentFrom: string;
  accentTo: string;
  available: boolean;
  stageLabel: string;
}

export const AVATAR_COLORS = [
  { id: 'violet', label: 'Ungu', hex: '#8b5cf6', light: '#c4b5fd', dark: '#4c1d95' },
  { id: 'pink', label: 'Pink', hex: '#ec4899', light: '#f9a8d4', dark: '#831843' },
  { id: 'cyan', label: 'Biru', hex: '#0ea5e9', light: '#7dd3fc', dark: '#0c4a6e' },
  { id: 'emerald', label: 'Hijau', hex: '#10b981', light: '#6ee7b7', dark: '#064e3b' },
  { id: 'amber', label: 'Emas', hex: '#f59e0b', light: '#fde68a', dark: '#78350f' },
  { id: 'rose', label: 'Merah', hex: '#f43f5e', light: '#fda4af', dark: '#881337' },
] as const;

export const BET_OPTIONS = [0, 100, 500, 1000] as const;

export const GAME_CATALOG: GameCatalogItem[] = [
  {
    id: 'ludo',
    name: 'Ludo',
    subtitle: '2–4 Pemain · Klasik 15×15',
    minPlayers: 2,
    maxPlayers: 4,
    image: '/src/assets/images/card_ludo_1798064239853.jpg',
    accentFrom: '#a855f7',
    accentTo: '#ec4899',
    available: true,
    stageLabel: 'Siap Main',
  },
  {
    id: 'ular_tangga',
    name: 'Ular Tangga',
    subtitle: '2–4 Pemain · Papan 1–100',
    minPlayers: 2,
    maxPlayers: 4,
    image: '/src/assets/images/card_ular_tangga_1798064241256.jpg',
    accentFrom: '#10b981',
    accentTo: '#06b6d4',
    available: false,
    stageLabel: 'Tahap 2',
  },
  {
    id: 'uno',
    name: 'UNO',
    subtitle: '2–4 Pemain · Kartu 3D',
    minPlayers: 2,
    maxPlayers: 4,
    image: '/src/assets/images/card_uno_1798064240067.jpg',
    accentFrom: '#f43f5e',
    accentTo: '#f59e0b',
    available: false,
    stageLabel: 'Tahap 3',
  },
  {
    id: 'gartic',
    name: 'Gartic',
    subtitle: '2–8 Pemain · Gambar & Tebak',
    minPlayers: 2,
    maxPlayers: 8,
    image: '/src/assets/images/card_gartic_1798064241043.jpg',
    accentFrom: '#38bdf8',
    accentTo: '#818cf8',
    available: false,
    stageLabel: 'Tahap 4',
  },
  {
    id: 'monopoli',
    name: 'Monopoli',
    subtitle: '2–4 Pemain · Kota Indonesia',
    minPlayers: 2,
    maxPlayers: 4,
    image: '/src/assets/images/card_monopoli_1798064241342.jpg',
    accentFrom: '#f59e0b',
    accentTo: '#ec4899',
    available: false,
    stageLabel: 'Tahap 5',
  },
];
