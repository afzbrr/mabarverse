export type GameId = 'ludo' | 'ular_tangga' | 'uno' | 'gartic' | 'monopoli';
export type Gender = 'male' | 'female';
export type LudoColor = 'red' | 'green' | 'yellow' | 'blue';
export type RoomStatus = 'waiting' | 'playing' | 'finished';

export interface PlayerProfile {
  id: string;
  name: string;
  username?: string;
  gender: Gender;
  avatarId?: string;
  avatarColor: string;
  coins: number;
  highestCoins?: number;
  gamesPlayed?: number;
  gamesWon?: number;
  isOwner: boolean;
  lastClaimAt: number;
  musicEnabled: boolean;
}

export interface PlayerDoc {
  id: string;
  name: string;
  username?: string;
  gender: Gender;
  avatarId: string;
  avatarColor: string;
  coins: number;
  highestCoins: number;
  gamesPlayed: number;
  gamesWon: number;
  isOwner: boolean;
  online: boolean;
  lastActive: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TransferDoc {
  id: string;
  fromId: string;
  fromName: string;
  fromAvatarId: string;
  fromAvatarColor: string;
  fromGender: Gender;
  fromIsOwner: boolean;
  toId: string;
  toName: string;
  toAvatarId: string;
  toAvatarColor: string;
  toGender: Gender;
  amount: number;
  createdAtMs: number;
  createdAt?: unknown;
}

export type BotDifficulty = 'santai' | 'jago' | 'pro';

export interface RoomSeat {
  id: string;
  name: string;
  gender: Gender;
  avatarId?: string;
  avatarColor: string;
  isOwner: boolean;
  isBot?: boolean;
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

/* ---------- 1) ULAR TANGGA ---------- */
export interface SnakesLastMove {
  playerId: string;
  color: LudoColor;
  from: number;
  landed: number;
  to: number;
  event: 'none' | 'snake' | 'ladder' | 'bounce' | 'win';
  rolledSix: boolean;
  note: string;
  seq: number;
}

export interface SnakesState {
  turnOrder: string[];
  turnIndex: number;
  diceValue: number | null;
  diceSeq: number;
  positions: Record<string, number>; // 1..100
  lastMove: SnakesLastMove | null;
  winnerId: string | null;
  winnerName: string | null;
}

/* ---------- 2) UNO ---------- */
export type UnoColor = 'red' | 'yellow' | 'green' | 'blue' | 'wild';
export type UnoValue =
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
  | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4';

export interface UnoCard {
  id: string;
  color: UnoColor;
  value: UnoValue;
}

export interface UnoState {
  turnOrder: string[];
  turnIndex: number;
  direction: 1 | -1;
  topCard: UnoCard;
  activeColor: Exclude<UnoColor, 'wild'>;
  drawPile: UnoCard[];
  discardPile: UnoCard[];
  handCounts: Record<string, number>;
  unoCalled: Record<string, boolean>;
  unoVulnerableId: string | null;
  mustChooseColor: boolean;
  drawnCard: UnoCard | null; // only shown as playable option for current turn player
  lastEvent: string;
  eventSeq: number;
  winnerId: string | null;
  winnerName: string | null;
}

export interface UnoHandDoc {
  playerId: string;
  cards: UnoCard[];
  updatedAt?: unknown;
}

/* ---------- 3) GARTIC ---------- */
export interface GarticStrokeDoc {
  id: string;
  roundKey: string;
  groupId: string;
  color: string;
  size: number;
  eraser: boolean;
  points: number[]; // flat normalized [x0, y0, x1, y1, ...]
  seq: number;
  createdAt?: unknown;
}

export interface GarticState {
  turnOrder: string[];
  round: number; // 1..3
  maxRounds: number; // 3
  drawerIndex: number; // index into turnOrder
  phase: 'choosing' | 'drawing' | 'reveal' | 'finished';
  roundKey: string;
  wordOptions: string[];
  wordLength: number;
  wordSpaces: number[]; // indices of spaces
  hintChars: Record<string, string>; // revealed index -> uppercase char
  revealedWord: string | null;
  turnEndsAt: number; // epoch ms
  guessedIds: string[];
  scores: Record<string, number>;
  lastNote: string;
  clearSeq: number;
  undoGroupIds: string[];
  winnerId: string | null;
  winnerName: string | null;
}

/* ---------- 4) MONOPOLI ---------- */
export interface MonopolyPropertyState {
  ownerId: string;
  houses: number; // 0..4 houses, 5 = hotel
}

export interface MonopolyCardView {
  kind: 'kesempatan' | 'dana_umum';
  title: string;
  description: string;
  effect: 'gain' | 'pay' | 'move' | 'jail' | 'jail_free';
  amount?: number;
  targetTile?: number;
}

export interface MonopolyState {
  turnOrder: string[];
  turnIndex: number;
  phase: 'roll' | 'buy_offer' | 'card_reveal' | 'jail_choice' | 'end_turn' | 'finished';
  dice1: number;
  dice2: number;
  diceSeq: number;
  consecutiveDoubles: number;
  rolledDouble: boolean;
  positions: Record<string, number>; // 0..39
  cash: Record<string, number>;
  jailTurns: Record<string, number>; // 0 = free, 1..3 = in jail
  jailFreeCards: Record<string, number>;
  bankruptIds: string[];
  properties: Record<string, MonopolyPropertyState>; // tileIndex string -> state
  activeOfferTile: number | null;
  activeCard: MonopolyCardView | null;
  lastNote: string;
  noteSeq: number;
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
  snakes?: SnakesState | null;
  uno?: UnoState | null;
  gartic?: GarticState | null;
  monopoly?: MonopolyState | null;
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
  senderAvatarId?: string;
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
  { id: 'orange', label: 'Oranye', hex: '#f97316', light: '#fdba74', dark: '#7c2d12' },
  { id: 'amber', label: 'Emas', hex: '#f59e0b', light: '#fde68a', dark: '#78350f' },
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
    id: 'uno',
    name: 'UNO',
    subtitle: '2–4 Pemain · Kartu 3D',
    minPlayers: 2,
    maxPlayers: 4,
    image: '/src/assets/images/card_uno_1798064240067.jpg',
    accentFrom: '#f43f5e',
    accentTo: '#f59e0b',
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
    available: true,
    stageLabel: 'Siap Main',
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
    available: true,
    stageLabel: 'Siap Main',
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
    available: true,
    stageLabel: 'Siap Main',
  },
];
