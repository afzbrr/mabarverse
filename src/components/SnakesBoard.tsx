import React, { useMemo } from 'react';
import { RoomSeat, SnakesState } from '../types/game';
import { getTileCenterPct, LADDERS, SNAKE_COLORS, SNAKES } from '../lib/snakes';
import { LUDO_COLOR_META } from '../lib/ludo';

interface SnakesBoardProps {
  snakes: SnakesState;
  seats: Record<string, RoomSeat>;
  displayPositions: Record<string, number>;
}

const TILE_PALETTE = [
  '#fef3c7', // soft amber
  '#e0f2fe', // sky
  '#fce7f3', // pink
  '#dcfce7', // mint
  '#ede9fe', // violet
];

export const SnakesBoard: React.FC<SnakesBoardProps> = ({
  snakes,
  seats,
  displayPositions,
}) => {
  const cells = useMemo(() => {
    const out: Array<{ num: number; row: number; col: number; bg: string }> = [];
    for (let row = 0; row < 10; row++) {
      const rowFromBottom = 9 - row;
      for (let col = 0; col < 10; col++) {
        const offset = rowFromBottom % 2 === 0 ? col : 9 - col;
        const num = rowFromBottom * 10 + offset + 1;
        const bg =
          num === 100
            ? 'linear-gradient(135deg, #fde047 0%, #f59e0b 100%)'
            : num === 1
              ? 'linear-gradient(135deg, #86efac 0%, #22c55e 100%)'
              : TILE_PALETTE[(row + col) % TILE_PALETTE.length];
        out.push({ num, row, col, bg });
      }
    }
    return out;
  }, []);

  const ladderEntries = useMemo(
    () =>
      Object.entries(LADDERS).map(([from, to]) => ({
        from: Number(from),
        to,
        a: getTileCenterPct(Number(from)),
        b: getTileCenterPct(to),
      })),
    []
  );

  const snakeEntries = useMemo(
    () =>
      Object.entries(SNAKES).map(([from, to], idx) => ({
        from: Number(from),
        to,
        a: getTileCenterPct(Number(from)),
        b: getTileCenterPct(to),
        theme: SNAKE_COLORS[idx % SNAKE_COLORS.length],
      })),
    []
  );

  const pawns = useMemo(() => {
    const byTile = new Map<number, string[]>();
    snakes.turnOrder.forEach((pid) => {
      const t = displayPositions[pid] ?? snakes.positions[pid] ?? 1;
      const list = byTile.get(t) ?? [];
      list.push(pid);
      byTile.set(t, list);
    });

    return snakes.turnOrder
      .map((pid) => {
        const seat = seats[pid];
        if (!seat) return null;
        const t = displayPositions[pid] ?? snakes.positions[pid] ?? 1;
        const center = getTileCenterPct(t);
        const peers = byTile.get(t) ?? [pid];
        const idx = peers.indexOf(pid);
        const count = peers.length;
        const ox = count > 1 ? ((idx % 2) * 2 - 1) * 1.9 : 0;
        const oy = count > 2 ? (idx < 2 ? -1.4 : 1.4) : 0;
        return {
          pid,
          seat,
          x: center.x + ox,
          y: center.y + oy,
          scale: count > 1 ? 0.8 : 1,
          isActive: snakes.turnOrder[snakes.turnIndex] === pid,
        };
      })
      .filter(Boolean) as Array<{
      pid: string;
      seat: RoomSeat;
      x: number;
      y: number;
      scale: number;
      isActive: boolean;
    }>;
  }, [snakes, seats, displayPositions]);

  return (
    <div className="relative mx-auto w-full max-w-[460px] select-none">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border-[3px] border-emerald-300/60 bg-[#0d1f2d] p-1 shadow-[0_12px_0_#064e3b,0_22px_40px_rgba(0,0,0,0.75),0_0_28px_rgba(16,185,129,0.3)] sm:rounded-3xl sm:p-1.5">
        <div className="relative h-full w-full overflow-hidden rounded-xl border border-black/25 bg-white">
          {/* 10x10 Zigzag Tiles */}
          <div className="grid h-full w-full grid-cols-10 grid-rows-10">
            {cells.map((cell) => (
              <div
                key={cell.num}
                className="relative flex items-start justify-start border-[0.5px] border-indigo-950/15 p-[6%]"
                style={{ background: cell.bg }}
              >
                <span
                  className={`font-display text-[9px] font-bold leading-none sm:text-[11px] tabular-nums ${
                    cell.num === 100
                      ? 'text-amber-950'
                      : cell.num === 1
                        ? 'text-emerald-950'
                        : 'text-indigo-950/70'
                  }`}
                >
                  {cell.num}
                </span>
                {cell.num === 100 && (
                  <span className="absolute bottom-[8%] right-[8%] h-2 w-2 rounded-full bg-amber-950/40" />
                )}
              </div>
            ))}
          </div>

          {/* 3D Ladders + 3D Curved Snakes SVG Overlay */}
          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="ladderWood" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#92400e" />
                <stop offset="40%" stopColor="#f59e0b" />
                <stop offset="65%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
              <filter id="softDrop3d" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0.6" dy="1.1" stdDeviation="0.55" floodColor="#090418" floodOpacity="0.48" />
              </filter>
            </defs>

            {/* 3D Ladders */}
            {ladderEntries.map((l) => {
              const dx = l.b.x - l.a.x;
              const dy = l.b.y - l.a.y;
              const len = Math.hypot(dx, dy);
              const nx = (-dy / len) * 1.9;
              const ny = (dx / len) * 1.9;
              const steps = Math.max(4, Math.round(len / 5.5));
              return (
                <g key={`lad-${l.from}`} filter="url(#softDrop3d)">
                  {/* Rungs */}
                  {Array.from({ length: steps - 1 }, (_, i) => {
                    const t = (i + 1) / steps;
                    const rx = l.a.x + dx * t;
                    const ry = l.a.y + dy * t;
                    return (
                      <line
                        key={i}
                        x1={rx - nx}
                        y1={ry - ny}
                        x2={rx + nx}
                        y2={ry + ny}
                        stroke="#fef08a"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                      />
                    );
                  })}
                  {/* Rails */}
                  <line
                    x1={l.a.x - nx}
                    y1={l.a.y - ny}
                    x2={l.b.x - nx}
                    y2={l.b.y - ny}
                    stroke="url(#ladderWood)"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <line
                    x1={l.a.x + nx}
                    y1={l.a.y + ny}
                    x2={l.b.x + nx}
                    y2={l.b.y + ny}
                    stroke="url(#ladderWood)"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* 3D Curved Glossy Snakes */}
            {snakeEntries.map((s) => {
              const dx = s.b.x - s.a.x;
              const dy = s.b.y - s.a.y;
              const len = Math.hypot(dx, dy) || 1;
              const px = (-dy / len) * (len > 35 ? 10 : 7);
              const py = (dx / len) * (len > 35 ? 10 : 7);
              const c1x = s.a.x + dx * 0.3 + px;
              const c1y = s.a.y + dy * 0.3 + py;
              const c2x = s.a.x + dx * 0.7 - px;
              const c2y = s.a.y + dy * 0.7 - py;
              const dPath = `M ${s.a.x} ${s.a.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${s.b.x} ${s.b.y}`;
              return (
                <g key={`snk-${s.from}`} filter="url(#softDrop3d)">
                  {/* Outer dark 3D rim */}
                  <path d={dPath} fill="none" stroke={s.theme.dark} strokeWidth="3.8" strokeLinecap="round" />
                  {/* Main body */}
                  <path d={dPath} fill="none" stroke={s.theme.body} strokeWidth="2.8" strokeLinecap="round" />
                  {/* Glossy dashed scales highlight */}
                  <path
                    d={dPath}
                    fill="none"
                    stroke={s.theme.belly}
                    strokeWidth="1.05"
                    strokeDasharray="1.8 2.8"
                    strokeLinecap="round"
                  />
                  {/* Snake Head */}
                  <circle cx={s.a.x} cy={s.a.y} r="2.75" fill={s.theme.body} stroke={s.theme.dark} strokeWidth="0.65" />
                  <circle cx={s.a.x - 0.9} cy={s.a.y - 0.6} r="0.65" fill="#ffffff" />
                  <circle cx={s.a.x + 0.9} cy={s.a.y - 0.6} r="0.65" fill="#ffffff" />
                  <circle cx={s.a.x - 0.9} cy={s.a.y - 0.6} r="0.32" fill="#090418" />
                  <circle cx={s.a.x + 0.9} cy={s.a.y - 0.6} r="0.32" fill="#090418" />
                  <path
                    d={`M ${s.a.x} ${s.a.y + 1.8} L ${s.a.x} ${s.a.y + 3.4} M ${s.a.x} ${s.a.y + 3.4} L ${s.a.x - 0.7} ${s.a.y + 4.1} M ${s.a.x} ${s.a.y + 3.4} L ${s.a.x + 0.7} ${s.a.y + 4.1}`}
                    stroke="#ef4444"
                    strokeWidth="0.45"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
          </svg>

          {/* 3D Hopping Pawns Layer */}
          {pawns.map((p) => {
            const meta = LUDO_COLOR_META[p.seat.color];
            return (
              <div
                key={p.pid}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-[70%] transition-[left,top] duration-200 ease-out"
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  width: '7.5%',
                  height: '9.2%',
                  zIndex: p.isActive ? 40 : 25,
                }}
              >
                <div
                  className={`relative flex h-full w-full items-end justify-center ${
                    p.isActive ? 'animate-pawn-ready' : ''
                  }`}
                  style={{ transform: `scale(${p.scale})` }}
                >
                  <span className="absolute bottom-[4%] h-[22%] w-[76%] rounded-full bg-black/50 blur-[1.5px]" />
                  <svg viewBox="0 0 40 48" className="relative h-full w-full drop-shadow-[0_3px_3px_rgba(0,0,0,0.45)]">
                    <path
                      d="M20 3 C11.5 3 6.5 9.5 6.5 16.5 C6.5 23 12 29 12 36 C12 40.5 15.5 43 20 43 C24.5 43 28 40.5 28 36 C28 29 33.5 23 33.5 16.5 C33.5 9.5 28.5 3 20 3 Z"
                      fill={meta.primary}
                      stroke={p.isActive ? '#fef08a' : '#ffffff'}
                      strokeWidth={p.isActive ? 3 : 2}
                    />
                    <circle cx="20" cy="16.5" r="5.5" fill="#fff" opacity="0.92" />
                    <circle cx="20" cy="16.5" r="2.8" fill={meta.dark} />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
