import React from 'react';
import { Home } from 'lucide-react';
import { MonopolyState, RoomSeat } from '../types/game';
import { getMonopolyGridPos, MONOPOLY_TILES } from '../lib/monopolyData';
import { LUDO_COLOR_META } from '../lib/ludo';

interface MonopolyBoardProps {
  monopoly: MonopolyState;
  seats: Record<string, RoomSeat>;
  onSelectTile?: (tileIndex: number) => void;
}

export const MonopolyBoard: React.FC<MonopolyBoardProps> = ({
  monopoly,
  seats,
  onSelectTile,
}) => {
  const activePid = monopoly.turnOrder[monopoly.turnIndex];

  // Group pawns per tile
  const pawnsByTile: Record<number, string[]> = {};
  monopoly.turnOrder.forEach((pid) => {
    if (monopoly.bankruptIds.includes(pid)) return;
    const t = monopoly.positions[pid] ?? 0;
    pawnsByTile[t] = [...(pawnsByTile[t] ?? []), pid];
  });

  return (
    <div className="relative mx-auto w-full max-w-[490px] select-none">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border-[3px] border-amber-300/65 bg-[#0f2c23] p-1 shadow-[0_12px_0_#071c16,0_22px_40px_rgba(0,0,0,0.75),0_0_28px_rgba(245,158,11,0.28)] sm:rounded-3xl">
        <div className="relative grid h-full w-full grid-cols-11 grid-rows-11 gap-[1px] rounded-xl bg-emerald-950/60 p-[1px]">
          {/* Center Table Brand Area */}
          <div className="col-start-2 col-end-11 row-start-2 row-end-11 flex flex-col items-center justify-center rounded-xl border border-emerald-400/20 bg-gradient-to-br from-[#0e382b] via-[#132c3d] to-[#1d1240] p-3 text-center">
            <span className="font-display text-lg font-bold tracking-wide text-amber-300 drop-shadow sm:text-2xl -skew-x-6">
              MONOPOLI
            </span>
            <span className="text-[10px] font-semibold tracking-wider text-emerald-200/80 uppercase sm:text-xs">
              Edisi Kota Indonesia
            </span>
            <p className="mt-2 line-clamp-3 max-w-[200px] text-[10px] font-medium text-purple-100/90 sm:text-xs">
              {monopoly.lastNote}
            </p>
          </div>

          {/* 40 Perimeter Tiles */}
          {MONOPOLY_TILES.map((tile) => {
            const { row, col } = getMonopolyGridPos(tile.index);
            const prop = monopoly.properties[String(tile.index)];
            const ownerSeat = prop ? seats[prop.ownerId] : null;
            const ownerColor = ownerSeat ? LUDO_COLOR_META[ownerSeat.color].primary : null;
            const pawns = pawnsByTile[tile.index] ?? [];
            const isCorner =
              tile.index === 0 || tile.index === 10 || tile.index === 20 || tile.index === 30;

            return (
              <button
                key={tile.index}
                type="button"
                onClick={() => onSelectTile?.(tile.index)}
                style={{ gridRow: row + 1, gridColumn: col + 1 }}
                className={`relative flex flex-col items-center justify-between overflow-hidden rounded-[4px] border border-black/30 p-[1px] text-center transition ${
                  isCorner
                    ? 'bg-gradient-to-br from-amber-100 to-amber-300'
                    : tile.type === 'chance'
                      ? 'bg-gradient-to-br from-pink-200 to-fuchsia-300'
                      : tile.type === 'chest'
                        ? 'bg-gradient-to-br from-sky-200 to-cyan-300'
                        : tile.type === 'tax'
                          ? 'bg-gradient-to-br from-rose-200 to-rose-300'
                          : 'bg-[#fefce8]'
                }`}
              >
                {/* Color group band */}
                {tile.groupColor && (
                  <span
                    className="block h-[24%] w-full shrink-0 rounded-t-[2px]"
                    style={{ backgroundColor: tile.groupColor }}
                  />
                )}

                {/* Tile short label */}
                <span className="line-clamp-1 px-[1px] font-display text-[6.5px] font-bold leading-tight text-slate-900 sm:text-[8px]">
                  {tile.shortName}
                </span>

                {/* Price or Houses indicator */}
                {prop ? (
                  <div className="flex w-full items-center justify-center gap-[1px] pb-[1px]">
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full ring-1 ring-white sm:h-2 sm:w-2"
                      style={{ backgroundColor: ownerColor ?? '#000' }}
                    />
                    {prop.houses > 0 && prop.houses < 5 && (
                      <span className="font-display text-[6px] font-bold text-emerald-800 sm:text-[7px]">
                        {prop.houses}R
                      </span>
                    )}
                    {prop.houses === 5 && (
                      <Home className="h-2 w-2 fill-rose-600 text-rose-700" />
                    )}
                  </div>
                ) : tile.price ? (
                  <span className="font-mono text-[5.5px] font-bold text-slate-600 sm:text-[7px]">
                    {tile.price / 1000}k
                  </span>
                ) : (
                  <span className="h-1" />
                )}

                {/* Pawns on this tile */}
                {pawns.length > 0 && (
                  <div className="pointer-events-none absolute inset-0 flex flex-wrap items-center justify-center gap-[1px]">
                    {pawns.map((pid) => {
                      const seat = seats[pid];
                      if (!seat) return null;
                      const meta = LUDO_COLOR_META[seat.color];
                      const active = pid === activePid;
                      return (
                        <span
                          key={pid}
                          className={`rounded-full border border-white shadow-[0_2px_4px_rgba(0,0,0,0.65)] ${
                            active ? 'h-3 w-3 animate-pawn-ready ring-1 ring-yellow-300 sm:h-3.5 sm:w-3.5' : 'h-2.5 w-2.5 sm:h-3 sm:w-3'
                          }`}
                          style={{ backgroundColor: meta.primary }}
                        />
                      );
                    })}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
