import { LudoColor, LudoState, RoomSeat } from '../types/game';

export interface GridCoord {
  row: number;
  col: number;
}

export const LUDO_COLORS: LudoColor[] = ['red', 'green', 'yellow', 'blue'];

export const LUDO_COLOR_META: Record<
  LudoColor,
  {
    name: string;
    primary: string;
    light: string;
    dark: string;
    tileBg: string;
    yardBg: string;
    ring: string;
  }
> = {
  red: {
    name: 'Merah',
    primary: '#ef4444',
    light: '#fca5a5',
    dark: '#991b1b',
    tileBg: '#dc2626',
    yardBg: 'linear-gradient(145deg, #ef4444 0%, #b91c1c 100%)',
    ring: '#fecaca',
  },
  green: {
    name: 'Hijau',
    primary: '#22c55e',
    light: '#86efac',
    dark: '#166534',
    tileBg: '#16a34a',
    yardBg: 'linear-gradient(145deg, #22c55e 0%, #15803d 100%)',
    ring: '#bbf7d0',
  },
  yellow: {
    name: 'Kuning',
    primary: '#eab308',
    light: '#fef08a',
    dark: '#854d0e',
    tileBg: '#eab308',
    yardBg: 'linear-gradient(145deg, #facc15 0%, #ca8a04 100%)',
    ring: '#fef9c3',
  },
  blue: {
    name: 'Biru',
    primary: '#3b82f6',
    light: '#93c5fd',
    dark: '#1e40af',
    tileBg: '#2563eb',
    yardBg: 'linear-gradient(145deg, #3b82f6 0%, #1d4ed8 100%)',
    ring: '#bfdbfe',
  },
};

// Classic 52-square clockwise Ludo King outer ring on a 15x15 board (0..14)
export const MAIN_TRACK: GridCoord[] = [
  // Red side going UP (0..4) — index 0 is Red start
  { row: 13, col: 6 },
  { row: 12, col: 6 },
  { row: 11, col: 6 },
  { row: 10, col: 6 },
  { row: 9, col: 6 },
  // Going LEFT into Green arm bottom (5..10)
  { row: 8, col: 5 },
  { row: 8, col: 4 },
  { row: 8, col: 3 },
  { row: 8, col: 2 }, // Safe Star (8)
  { row: 8, col: 1 },
  { row: 8, col: 0 },
  // Left edge UP (11..12)
  { row: 7, col: 0 }, // Green home entry turn
  { row: 6, col: 0 },
  // Green side going RIGHT (13..17) — index 13 is Green start
  { row: 6, col: 1 },
  { row: 6, col: 2 },
  { row: 6, col: 3 },
  { row: 6, col: 4 },
  { row: 6, col: 5 },
  // Going UP into Yellow arm left (18..23)
  { row: 5, col: 6 },
  { row: 4, col: 6 },
  { row: 3, col: 6 },
  { row: 2, col: 6 }, // Safe Star (21)
  { row: 1, col: 6 },
  { row: 0, col: 6 },
  // Top edge RIGHT (24..25)
  { row: 0, col: 7 }, // Yellow home entry turn
  { row: 0, col: 8 },
  // Yellow side going DOWN (26..30) — index 26 is Yellow start
  { row: 1, col: 8 },
  { row: 2, col: 8 },
  { row: 3, col: 8 },
  { row: 4, col: 8 },
  { row: 5, col: 8 },
  // Going RIGHT into Blue arm top (31..36)
  { row: 6, col: 9 },
  { row: 6, col: 10 },
  { row: 6, col: 11 },
  { row: 6, col: 12 }, // Safe Star (34)
  { row: 6, col: 13 },
  { row: 6, col: 14 },
  // Right edge DOWN (37..38)
  { row: 7, col: 14 }, // Blue home entry turn
  { row: 8, col: 14 },
  // Blue side going LEFT (39..43) — index 39 is Blue start
  { row: 8, col: 13 },
  { row: 8, col: 12 },
  { row: 8, col: 11 },
  { row: 8, col: 10 },
  { row: 8, col: 9 },
  // Going DOWN into Red arm right (44..49)
  { row: 9, col: 8 },
  { row: 10, col: 8 },
  { row: 11, col: 8 },
  { row: 12, col: 8 }, // Safe Star (47)
  { row: 13, col: 8 },
  { row: 14, col: 8 },
  // Bottom edge LEFT (50..51)
  { row: 14, col: 7 }, // Red home entry turn
  { row: 14, col: 6 },
];

export const START_OFFSET: Record<LudoColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39,
};

// Colored safe start squares + 4 star squares
export const SAFE_TRACK_INDICES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);
export const STAR_TRACK_INDICES = new Set<number>([8, 21, 34, 47]);

// 5-cell private home stretches (relative progress 51..55; 56 is FINISH)
export const HOME_STRETCH: Record<LudoColor, GridCoord[]> = {
  red: [
    { row: 13, col: 7 },
    { row: 12, col: 7 },
    { row: 11, col: 7 },
    { row: 10, col: 7 },
    { row: 9, col: 7 },
  ],
  green: [
    { row: 7, col: 1 },
    { row: 7, col: 2 },
    { row: 7, col: 3 },
    { row: 7, col: 4 },
    { row: 7, col: 5 },
  ],
  yellow: [
    { row: 1, col: 7 },
    { row: 2, col: 7 },
    { row: 3, col: 7 },
    { row: 4, col: 7 },
    { row: 5, col: 7 },
  ],
  blue: [
    { row: 7, col: 13 },
    { row: 7, col: 12 },
    { row: 7, col: 11 },
    { row: 7, col: 10 },
    { row: 7, col: 9 },
  ],
};

// Exact yard pawn resting slots (floating center % inside the 15x15 grid)
export const YARD_SLOTS: Record<LudoColor, GridCoord[]> = {
  red: [
    { row: 10.65, col: 1.65 },
    { row: 10.65, col: 3.35 },
    { row: 12.35, col: 1.65 },
    { row: 12.35, col: 3.35 },
  ],
  green: [
    { row: 1.65, col: 1.65 },
    { row: 1.65, col: 3.35 },
    { row: 3.35, col: 1.65 },
    { row: 3.35, col: 3.35 },
  ],
  yellow: [
    { row: 1.65, col: 10.65 },
    { row: 1.65, col: 12.35 },
    { row: 3.35, col: 10.65 },
    { row: 3.35, col: 12.35 },
  ],
  blue: [
    { row: 10.65, col: 10.65 },
    { row: 10.65, col: 12.35 },
    { row: 12.35, col: 10.65 },
    { row: 12.35, col: 12.35 },
  ],
};

export const FINISH_SLOTS: Record<LudoColor, GridCoord> = {
  red: { row: 7.75, col: 7.0 },
  green: { row: 7.0, col: 6.25 },
  yellow: { row: 6.25, col: 7.0 },
  blue: { row: 7.0, col: 7.75 },
};

export function pickSeatColor(existingColors: LudoColor[], maxPlayers: number): LudoColor {
  // For 2-player rooms, place diagonally opposite (Red vs Yellow)
  if (maxPlayers === 2) {
    if (!existingColors.includes('red')) return 'red';
    if (!existingColors.includes('yellow')) return 'yellow';
  }
  for (const color of LUDO_COLORS) {
    if (!existingColors.includes(color)) return color;
  }
  return 'red';
}

export function getGlobalTrackIndex(color: LudoColor, relPos: number): number | null {
  if (relPos < 0 || relPos > 50) return null;
  return (START_OFFSET[color] + relPos) % 52;
}

export function getPawnGridCoord(
  color: LudoColor,
  pawnIndex: number,
  relPos: number
): GridCoord {
  if (relPos === -1) {
    return YARD_SLOTS[color][pawnIndex] || YARD_SLOTS[color][0];
  }
  if (relPos >= 0 && relPos <= 50) {
    const gIdx = (START_OFFSET[color] + relPos) % 52;
    return MAIN_TRACK[gIdx];
  }
  if (relPos >= 51 && relPos <= 55) {
    return HOME_STRETCH[color][relPos - 51];
  }
  return FINISH_SLOTS[color];
}

export function getValidPawnIndices(positions: number[], diceValue: number): number[] {
  const valid: number[] = [];
  for (let i = 0; i < 4; i++) {
    const pos = positions[i];
    if (pos === -1) {
      if (diceValue === 6) valid.push(i);
    } else if (pos < 56) {
      if (pos + diceValue <= 56) valid.push(i);
    }
  }
  return valid;
}

export function createInitialLudoState(seats: Record<string, RoomSeat>, playerIds: string[]): LudoState {
  // Order turns clockwise following board color order
  const ordered = [...playerIds].sort((a, b) => {
    const ca = LUDO_COLORS.indexOf(seats[a]?.color ?? 'red');
    const cb = LUDO_COLORS.indexOf(seats[b]?.color ?? 'red');
    return ca - cb;
  });
  const positions: Record<string, number[]> = {};
  ordered.forEach((pid) => {
    positions[pid] = [-1, -1, -1, -1];
  });
  return {
    turnOrder: ordered,
    turnIndex: 0,
    diceValue: null,
    diceSeq: 0,
    phase: 'roll',
    consecutiveSixes: 0,
    positions,
    lastMove: null,
    winnerId: null,
    winnerName: null,
  };
}

export function applyDiceRoll(
  state: LudoState,
  seats: Record<string, RoomSeat>,
  playerId: string,
  rolled: number
): LudoState {
  const currentPid = state.turnOrder[state.turnIndex];
  if (currentPid !== playerId || state.phase !== 'roll') return state;

  const myPos = state.positions[playerId] ?? [-1, -1, -1, -1];
  const nextSixes = rolled === 6 ? state.consecutiveSixes + 1 : 0;
  const nextSeq = state.diceSeq + 1;
  const seatName = seats[playerId]?.name ?? 'Pemain';
  const color = seats[playerId]?.color ?? 'red';

  // Three consecutive 6s => forfeit turn!
  if (nextSixes >= 3) {
    return {
      ...state,
      diceValue: rolled,
      diceSeq: nextSeq,
      phase: 'roll',
      consecutiveSixes: 0,
      turnIndex: (state.turnIndex + 1) % state.turnOrder.length,
      lastMove: {
        playerId,
        color,
        pawnIndex: -1,
        from: -1,
        to: -1,
        capturedPlayerId: null,
        capturedColor: null,
        capturedPawn: null,
        rolledSix: false,
        note: `${seatName} dapat 6 tiga kali! Giliran hangus.`,
        seq: nextSeq,
      },
    };
  }

  const valid = getValidPawnIndices(myPos, rolled);
  if (valid.length === 0) {
    return {
      ...state,
      diceValue: rolled,
      diceSeq: nextSeq,
      phase: 'roll',
      consecutiveSixes: 0,
      turnIndex: (state.turnIndex + 1) % state.turnOrder.length,
      lastMove: {
        playerId,
        color,
        pawnIndex: -1,
        from: -1,
        to: -1,
        capturedPlayerId: null,
        capturedColor: null,
        capturedPawn: null,
        rolledSix: false,
        note: `${seatName} lempar ${rolled}, belum bisa jalan.`,
        seq: nextSeq,
      },
    };
  }

  return {
    ...state,
    diceValue: rolled,
    diceSeq: nextSeq,
    phase: 'move',
    consecutiveSixes: nextSixes,
  };
}

export function applyPawnMove(
  state: LudoState,
  seats: Record<string, RoomSeat>,
  playerId: string,
  pawnIndex: number
): LudoState {
  const currentPid = state.turnOrder[state.turnIndex];
  if (currentPid !== playerId || state.phase !== 'move' || !state.diceValue) return state;

  const dice = state.diceValue;
  const myPositions = [...(state.positions[playerId] ?? [-1, -1, -1, -1])];
  const from = myPositions[pawnIndex];
  const valid = getValidPawnIndices(myPositions, dice);
  if (!valid.includes(pawnIndex)) return state;

  const to = from === -1 ? 0 : from + dice;
  myPositions[pawnIndex] = to;

  const newPositions: Record<string, number[]> = {};
  for (const pid of Object.keys(state.positions)) {
    newPositions[pid] = [...state.positions[pid]];
  }
  newPositions[playerId] = myPositions;

  const myColor = seats[playerId]?.color ?? 'red';
  const myName = seats[playerId]?.name ?? 'Pemain';

  // Check capture on main track (0..50) if NOT safe/star tile
  let capturedPlayerId: string | null = null;
  let capturedColor: LudoColor | null = null;
  let capturedPawn: number | null = null;

  const destGlobal = getGlobalTrackIndex(myColor, to);
  if (destGlobal !== null && !SAFE_TRACK_INDICES.has(destGlobal)) {
    for (const oppId of state.turnOrder) {
      if (oppId === playerId) continue;
      const oppColor = seats[oppId]?.color ?? 'red';
      const oppPawns = newPositions[oppId];
      for (let j = 0; j < 4; j++) {
        const oppGlobal = getGlobalTrackIndex(oppColor, oppPawns[j]);
        if (oppGlobal === destGlobal) {
          oppPawns[j] = -1;
          capturedPlayerId = oppId;
          capturedColor = oppColor;
          capturedPawn = j;
        }
      }
    }
  }

  const reachedFinish = to === 56;
  const allFinished = myPositions.every((p) => p === 56);
  const nextSeq = (state.lastMove?.seq ?? 0) + state.diceSeq + 1;

  let note = `${myName} jalan ${dice} petak`;
  if (from === -1) note = `${myName} keluarin pion!`;
  if (reachedFinish) note = `${myName} masuk FINISH!`;
  if (capturedPlayerId) {
    const oppName = seats[capturedPlayerId]?.name ?? 'lawan';
    note = `${myName} memakan pion ${oppName}! +1 giliran`;
  } else if (dice === 6 && !allFinished) {
    note += ' · Dapat 6, jalan lagi!';
  }

  if (allFinished) {
    return {
      ...state,
      positions: newPositions,
      phase: 'finished',
      winnerId: playerId,
      winnerName: myName,
      lastMove: {
        playerId,
        color: myColor,
        pawnIndex,
        from,
        to,
        capturedPlayerId,
        capturedColor,
        capturedPawn,
        rolledSix: false,
        note: `${myName} MENANG LUDO!`,
        seq: nextSeq,
      },
    };
  }

  // Bonus turn on rolling 6, capturing an opponent, or bringing a pawn to Finish!
  const bonusTurn = dice === 6 || capturedPlayerId !== null || reachedFinish;

  return {
    ...state,
    positions: newPositions,
    phase: 'roll',
    diceValue: null,
    consecutiveSixes: dice === 6 ? state.consecutiveSixes : 0,
    turnIndex: bonusTurn ? state.turnIndex : (state.turnIndex + 1) % state.turnOrder.length,
    lastMove: {
      playerId,
      color: myColor,
      pawnIndex,
      from,
      to,
      capturedPlayerId,
      capturedColor,
      capturedPawn,
      rolledSix: dice === 6,
      note,
      seq: nextSeq,
    },
  };
}
