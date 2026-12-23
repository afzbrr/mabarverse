import { RoomSeat, SnakesState } from '../types/game';

export const LADDERS: Record<number, number> = {
  4: 25,
  13: 46,
  33: 49,
  42: 63,
  50: 69,
  62: 81,
  74: 92,
};

export const SNAKES: Record<number, number> = {
  27: 5,
  40: 3,
  43: 18,
  54: 31,
  66: 45,
  76: 58,
  89: 53,
  99: 41,
};

export const SNAKE_COLORS = [
  { body: '#10b981', belly: '#a7f3d0', dark: '#065f46' },
  { body: '#ec4899', belly: '#fbcfe8', dark: '#831843' },
  { body: '#f59e0b', belly: '#fef08a', dark: '#78350f' },
  { body: '#8b5cf6', belly: '#ddd6fe', dark: '#4c1d95' },
  { body: '#06b6d4', belly: '#a5f3fc', dark: '#155e75' },
  { body: '#ef4444', belly: '#fecaca', dark: '#7f1d1d' },
  { body: '#22c55e', belly: '#bbf7d0', dark: '#14532d' },
  { body: '#f43f5e', belly: '#fecdd3', dark: '#881337' },
];

/** Returns 0..99 grid center percentage { x, y } for tile number 1..100 (zigzag bottom->top) */
export function getTileCenterPct(tile: number): { x: number; y: number; row: number; col: number } {
  const t = Math.min(100, Math.max(1, tile));
  const rowFromBottom = Math.floor((t - 1) / 10); // 0..9
  const offset = (t - 1) % 10;
  const col = rowFromBottom % 2 === 0 ? offset : 9 - offset;
  const row = 9 - rowFromBottom; // 0 = top, 9 = bottom
  return {
    row,
    col,
    x: (col + 0.5) * 10,
    y: (row + 0.5) * 10,
  };
}

export function createInitialSnakesState(playerIds: string[]): SnakesState {
  const positions: Record<string, number> = {};
  playerIds.forEach((pid) => {
    positions[pid] = 1;
  });
  return {
    turnOrder: [...playerIds],
    turnIndex: 0,
    diceValue: null,
    diceSeq: 0,
    positions,
    lastMove: null,
    winnerId: null,
    winnerName: null,
  };
}

export function applySnakesRoll(
  state: SnakesState,
  seats: Record<string, RoomSeat>,
  playerId: string,
  rolled: number
): SnakesState {
  const currentPid = state.turnOrder[state.turnIndex];
  if (currentPid !== playerId || state.winnerId) return state;

  const from = state.positions[playerId] ?? 1;
  const name = seats[playerId]?.name ?? 'Pemain';
  const color = seats[playerId]?.color ?? 'red';
  const nextSeq = state.diceSeq + 1;

  let landed = from + rolled;
  let event: 'none' | 'snake' | 'ladder' | 'bounce' | 'win' = 'none';
  let note = `${name} lempar ${rolled} (${from} → ${Math.min(100, landed)})`;

  if (landed > 100) {
    landed = 100 - (landed - 100);
    event = 'bounce';
    note = `${name} kelebihan! Mental balik ke ${landed}`;
  }

  let to = landed;
  if (landed === 100) {
    event = 'win';
    note = `${name} sampai 100 dan MENANG!`;
  } else if (LADDERS[landed]) {
    to = LADDERS[landed];
    event = 'ladder';
    note = `${name} naik tangga dari ${landed} ke ${to}!`;
  } else if (SNAKES[landed]) {
    to = SNAKES[landed];
    event = 'snake';
    note = `${name} kena ular! Turun dari ${landed} ke ${to}.`;
  }

  const rolledSix = rolled === 6 && event !== 'win';
  if (rolledSix) {
    note += ' · Dapat 6, jalan lagi!';
  }

  const nextPositions = { ...state.positions, [playerId]: to };

  return {
    ...state,
    diceValue: rolled,
    diceSeq: nextSeq,
    positions: nextPositions,
    turnIndex:
      event === 'win' || rolledSix
        ? state.turnIndex
        : (state.turnIndex + 1) % state.turnOrder.length,
    winnerId: event === 'win' ? playerId : null,
    winnerName: event === 'win' ? name : null,
    lastMove: {
      playerId,
      color,
      from,
      landed,
      to,
      event,
      rolledSix,
      note,
      seq: nextSeq,
    },
  };
}
