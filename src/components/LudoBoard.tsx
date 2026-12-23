import React, { useMemo } from 'react';
import { Star } from 'lucide-react';
import { LudoColor, LudoState, RoomSeat } from '../types/game';
import {
  getPawnGridCoord,
  getValidPawnIndices,
  HOME_STRETCH,
  LUDO_COLOR_META,
  MAIN_TRACK,
  STAR_TRACK_INDICES,
  START_OFFSET,
} from '../lib/ludo';

interface LudoBoardProps {
  ludo: LudoState;
  seats: Record<string, RoomSeat>;
  myId: string;
  isMyTurn: boolean;
  onMovePawn: (pawnIndex: number) => void;
  hopKey?: string | null;
}

const CELL_COLORS: Record<string, { bg: string; isStart?: LudoColor; isStar?: boolean; isHome?: LudoColor }> = {};

// Populate start squares & star squares
(['red', 'green', 'yellow', 'blue'] as LudoColor[]).forEach((c) => {
  const startCoord = MAIN_TRACK[START_OFFSET[c]];
  CELL_COLORS[`${startCoord.row}-${startCoord.col}`] = {
    bg: LUDO_COLOR_META[c].tileBg,
    isStart: c,
  };
  HOME_STRETCH[c].forEach((coord) => {
    CELL_COLORS[`${coord.row}-${coord.col}`] = {
      bg: LUDO_COLOR_META[c].tileBg,
      isHome: c,
    };
  });
});

STAR_TRACK_INDICES.forEach((idx) => {
  const coord = MAIN_TRACK[idx];
  CELL_COLORS[`${coord.row}-${coord.col}`] = {
    ...(CELL_COLORS[`${coord.row}-${coord.col}`] || { bg: '#f3e8ff' }),
    isStar: true,
  };
});

export const LudoBoard: React.FC<LudoBoardProps> = ({
  ludo,
  seats,
  myId,
  isMyTurn,
  onMovePawn,
  hopKey,
}) => {
  const activePlayerId = ludo.turnOrder[ludo.turnIndex];
  const validPawns = useMemo(() => {
    if (!isMyTurn || ludo.phase !== 'move' || !ludo.diceValue) return new Set<number>();
    const myPos = ludo.positions[myId] ?? [-1, -1, -1, -1];
    return new Set<number>(getValidPawnIndices(myPos, ludo.diceValue));
  }, [isMyTurn, ludo.phase, ludo.diceValue, ludo.positions, myId]);

  // Flatten all pawns and compute clean stacking offsets per shared cell
  const renderedPawns = useMemo(() => {
    const raw: Array<{
      key: string;
      playerId: string;
      color: LudoColor;
      pawnIndex: number;
      relPos: number;
      row: number;
      col: number;
      canMove: boolean;
      cellBucket: string;
    }> = [];

    for (const pid of ludo.turnOrder) {
      const seat = seats[pid];
      if (!seat) continue;
      const arr = ludo.positions[pid] ?? [-1, -1, -1, -1];
      arr.forEach((relPos, idx) => {
        const coord = getPawnGridCoord(seat.color, idx, relPos);
        const canMove = pid === myId && validPawns.has(idx);
        const bucket =
          relPos === -1
            ? `yard-${seat.color}-${idx}`
            : relPos === 56
              ? `fin-${seat.color}`
              : `${coord.row}-${coord.col}`;
        raw.push({
          key: `${pid}-${idx}`,
          playerId: pid,
          color: seat.color,
          pawnIndex: idx,
          relPos,
          row: coord.row,
          col: coord.col,
          canMove,
          cellBucket: bucket,
        });
      });
    }

    const groups = new Map<string, typeof raw>();
    raw.forEach((p) => {
      const g = groups.get(p.cellBucket) ?? [];
      g.push(p);
      groups.set(p.cellBucket, g);
    });

    return raw.map((p) => {
      const g = groups.get(p.cellBucket) ?? [p];
      const indexInGroup = g.indexOf(p);
      const count = g.length;
      let offsetX = 0;
      let offsetY = 0;
      let scale = 1;
      if (count > 1) {
        scale = 0.78;
        const angle = (indexInGroup / count) * Math.PI * 2;
        offsetX = Math.cos(angle) * 1.4;
        offsetY = Math.sin(angle) * 1.4;
      }
      return {
        ...p,
        leftPct: ((p.col + 0.5) / 15) * 100 + offsetX,
        topPct: ((p.row + 0.5) / 15) * 100 + offsetY,
        scale,
        zIndex: p.canMove ? 40 : p.playerId === activePlayerId ? 25 : 15 + indexInGroup,
      };
    });
  }, [ludo.turnOrder, ludo.positions, seats, myId, validPawns, activePlayerId]);

  const cellPct = 100 / 15;

  return (
    <div
      className="relative mx-auto w-full max-w-[460px] select-none"
      style={{ perspective: 980 }}
    >
      {/* 3D Board Plinth Frame */}
      <div
        className="relative aspect-square w-full overflow-hidden rounded-2xl border-[3px] border-purple-300/60 bg-[#f8f5ff] p-1 shadow-[0_12px_0_#2e1065,0_22px_40px_rgba(0,0,0,0.75),0_0_28px_rgba(192,38,211,0.35)] sm:rounded-3xl sm:p-1.5"
      >
        <div className="relative h-full w-full overflow-hidden rounded-xl border border-indigo-950/35 bg-white">
          {/* Base 15x15 Grid Cells */}
          <div className="grid h-full w-full grid-cols-15 grid-rows-15">
            {Array.from({ length: 225 }, (_, i) => {
              const r = Math.floor(i / 15);
              const c = i % 15;
              const isYard =
                (r < 6 && c < 6) ||
                (r < 6 && c >= 9) ||
                (r >= 9 && c < 6) ||
                (r >= 9 && c >= 9);
              const isCenter = r >= 6 && r <= 8 && c >= 6 && c <= 8;

              if (isYard || isCenter) {
                return <div key={i} className="bg-transparent" />;
              }

              const meta = CELL_COLORS[`${r}-${c}`];
              const bg = meta?.bg ?? '#faf5ff';

              return (
                <div
                  key={i}
                  className="relative flex items-center justify-center border-[0.5px] border-indigo-950/20"
                  style={{ backgroundColor: bg }}
                >
                  {meta?.isStar && (
                    <Star
                      className={`h-[64%] w-[64%] ${
                        meta.isStart
                          ? 'fill-white/85 text-white'
                          : 'fill-purple-500/80 text-purple-700'
                      }`}
                    />
                  )}
                  {meta?.isStart && !meta.isStar && (
                    <span className="h-[34%] w-[34%] rounded-full bg-white/85 shadow-inner" />
                  )}
                </div>
              );
            })}
          </div>

          {/* 4 Raised Colored Yards */}
          {(
            [
              { color: 'green' as const, top: 0, left: 0 },
              { color: 'yellow' as const, top: 0, left: 9 },
              { color: 'red' as const, top: 9, left: 0 },
              { color: 'blue' as const, top: 9, left: 9 },
            ] as const
          ).map(({ color, top, left }) => {
            const isActiveYard = seats[activePlayerId]?.color === color;
            return (
              <div
                key={color}
                className="absolute flex items-center justify-center p-[3.2%]"
                style={{
                  top: `${top * cellPct}%`,
                  left: `${left * cellPct}%`,
                  width: `${6 * cellPct}%`,
                  height: `${6 * cellPct}%`,
                  background: LUDO_COLOR_META[color].yardBg,
                  boxShadow: isActiveYard
                    ? '0 0 0 3px #fef08a inset, 0 0 22px rgba(254,240,138,0.65) inset'
                    : '0 0 0 1px rgba(255,255,255,0.28) inset',
                }}
              >
                <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-[16%] rounded-2xl border-2 border-white/60 bg-white/95 p-[14%] shadow-[0_4px_12px_rgba(0,0,0,0.22)_inset]">
                  {[0, 1, 2, 3].map((slot) => (
                    <div
                      key={slot}
                      className="rounded-full shadow-[0_2px_6px_rgba(0,0,0,0.18)_inset]"
                      style={{
                        background: `radial-gradient(circle at 35% 30%, ${LUDO_COLOR_META[color].light}, ${LUDO_COLOR_META[color].primary})`,
                        border: `2px solid ${LUDO_COLOR_META[color].ring}`,
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {/* Center 3x3 Finish Triangles */}
          <div
            className="absolute overflow-hidden"
            style={{
              top: `${6 * cellPct}%`,
              left: `${6 * cellPct}%`,
              width: `${3 * cellPct}%`,
              height: `${3 * cellPct}%`,
            }}
          >
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <polygon points="0,0 100,0 50,50" fill={LUDO_COLOR_META.yellow.primary} />
              <polygon points="100,0 100,100 50,50" fill={LUDO_COLOR_META.blue.primary} />
              <polygon points="0,100 100,100 50,50" fill={LUDO_COLOR_META.red.primary} />
              <polygon points="0,0 0,100 50,50" fill={LUDO_COLOR_META.green.primary} />
              <circle
                cx="50"
                cy="50"
                r="14"
                fill="#ffffff"
                stroke="#4c1d95"
                strokeWidth="3"
              />
              <polygon points="50,40 53,47 60,47 54.5,51.5 56.5,58 50,54 43.5,58 45.5,51.5 40,47 47,47" fill="#f59e0b" />
            </svg>
          </div>

          {/* 3D Glossy Pawns Layer */}
          {renderedPawns.map((p) => {
            const meta = LUDO_COLOR_META[p.color];
            const isHopping = hopKey === p.key;
            return (
              <button
                key={p.key}
                type="button"
                disabled={!p.canMove}
                onClick={() => p.canMove && onMovePawn(p.pawnIndex)}
                aria-label={`Pion ${meta.name} nomor ${p.pawnIndex + 1}`}
                className={`absolute flex -translate-x-1/2 -translate-y-[66%] items-center justify-center transition-[left,top] duration-200 ease-out focus-visible:outline-none ${
                  p.canMove ? 'cursor-pointer' : 'pointer-events-none'
                }`}
                style={{
                  left: `${p.leftPct}%`,
                  top: `${p.topPct}%`,
                  width: `${cellPct * 1.18}%`,
                  height: `${cellPct * 1.38}%`,
                  zIndex: p.zIndex,
                }}
              >
                <div
                  className={`relative flex h-full w-full items-end justify-center ${
                    p.canMove ? 'animate-pawn-ready' : isHopping ? 'animate-pawn-hop' : ''
                  }`}
                  style={{ transform: `scale(${p.scale})` }}
                >
                  {/* Selection glow ring when movable */}
                  {p.canMove && (
                    <span
                      className="pointer-events-none absolute bottom-[4%] h-[42%] w-[98%] rounded-full border-2 border-white shadow-[0_0_12px_#ffffff,0_0_18px_#fde047]"
                    />
                  )}

                  {/* Ground shadow under pawn */}
                  <span
                    className="pointer-events-none absolute bottom-[6%] h-[20%] w-[72%] rounded-full bg-black/45 blur-[2px]"
                  />

                  {/* 3D Pin/Pawn SVG */}
                  <svg viewBox="0 0 40 48" className="relative h-full w-full drop-shadow-[0_3px_3px_rgba(0,0,0,0.45)]">
                    <defs>
                      <radialGradient id={`pawnGrad-${p.color}`} cx="34%" cy="28%" r="70%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                        <stop offset="32%" stopColor={meta.light} />
                        <stop offset="68%" stopColor={meta.primary} />
                        <stop offset="100%" stopColor={meta.dark} />
                      </radialGradient>
                    </defs>
                    <path
                      d="M20 3 C11.5 3 6.5 9.5 6.5 16.5 C6.5 23 12 29 12 36 C12 40.5 15.5 43 20 43 C24.5 43 28 40.5 28 36 C28 29 33.5 23 33.5 16.5 C33.5 9.5 28.5 3 20 3 Z"
                      fill={`url(#pawnGrad-${p.color})`}
                      stroke={p.canMove ? '#fef08a' : '#ffffff'}
                      strokeWidth={p.canMove ? 2.6 : 1.9}
                    />
                    <circle cx="20" cy="16.5" r="5.6" fill="#ffffff" opacity="0.92" />
                    <circle cx="20" cy="16.5" r="3" fill={meta.primary} />
                    <ellipse cx="15" cy="11" rx="2.6" ry="4.5" fill="#ffffff" opacity="0.45" transform="rotate(-24 15 11)" />
                  </svg>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
