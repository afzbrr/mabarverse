import React, { useMemo } from 'react';
import { Home, RotateCcw, Trophy } from 'lucide-react';
import { RoomSeat } from '../types/game';
import { PlayerAvatar } from './PlayerAvatar';
import { OwnerBadge } from './OwnerBadge';
import { SpinningCoin } from './CoinIcon';
import { AppleEmoji } from './AppleEmoji';

interface VictoryModalProps {
  winnerSeat: RoomSeat | null;
  winnerName: string;
  isMeWinner: boolean;
  rewardAmount: number;
  isOwnerWinner: boolean;
  onRematch: () => void;
  onExit: () => void;
}

const CONFETTI_COLORS = ['#ec4899', '#a855f7', '#38bdf8', '#fde047', '#4ade80', '#fb7185'];

export const VictoryModal: React.FC<VictoryModalProps> = ({
  winnerSeat,
  winnerName,
  isMeWinner,
  rewardAmount,
  isOwnerWinner,
  onRematch,
  onExit,
}) => {
  const confetti = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: `${(i * 2.95) % 100}%`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: `${(i % 8) * 0.14}s`,
        dur: `${2.2 + (i % 5) * 0.45}s`,
        drift: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 18)}px`,
        spin: `${360 + (i % 3) * 240}deg`,
        w: i % 3 === 0 ? 10 : 8,
        h: i % 3 === 0 ? 16 : 8,
      })),
    []
  );

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/78 px-4 backdrop-blur-md">
      {/* Confetti shower */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {confetti.map((c) => (
          <span
            key={c.id}
            className="absolute top-0 rounded-sm"
            style={
              {
                left: c.left,
                width: c.w,
                height: c.h,
                backgroundColor: c.color,
                animation: `confettiFall ${c.dur} linear ${c.delay} infinite`,
                '--drift': c.drift,
                '--spin': c.spin,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="glass-3d animate-pop-in relative z-10 w-full max-w-sm rounded-3xl p-6 text-center">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-b from-yellow-300 to-amber-600 shadow-[0_6px_0_#78350f,0_0_30px_rgba(251,191,36,0.75)]">
          <Trophy className="h-9 w-9 text-amber-950" />
        </div>

        <p className="font-display text-xs font-bold tracking-widest text-pink-300 uppercase">
          {isMeWinner ? 'Kamu Juara!' : 'Permainan Selesai'}
        </p>
        <h2 className="mt-1 font-display text-3xl font-bold text-white">
          {winnerName}
        </h2>

        <div className="mt-3 flex flex-col items-center justify-center gap-2">
          {winnerSeat && (
            <PlayerAvatar
              gender={winnerSeat.gender}
              avatarId={winnerSeat.avatarId}
              color={winnerSeat.avatarColor}
              isOwner={winnerSeat.isOwner}
              size={68}
            />
          )}
          {winnerSeat?.isOwner && <OwnerBadge />}
        </div>

        {/* Reward Pill */}
        <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-yellow-300/50 bg-amber-500/20 px-4 py-2">
          <SpinningCoin size={20} />
          <span className="font-display text-base font-bold text-yellow-200 tabular-nums">
            {isOwnerWinner
              ? 'Juara! (∞ Coin)'
              : `+${rewardAmount.toLocaleString('id-ID')} Coin`}
          </span>
          <AppleEmoji emoji="🎉" size={18} />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={onRematch}
            className="btn-3d btn-3d-green flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-4 py-3 font-display text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Main Lagi
          </button>
          <button
            type="button"
            onClick={onExit}
            className="btn-3d btn-3d-dark flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-4 py-3 font-display text-sm font-bold text-purple-100"
          >
            <Home className="h-4 w-4" />
            Keluar Room
          </button>
        </div>
      </div>
    </div>
  );
};
