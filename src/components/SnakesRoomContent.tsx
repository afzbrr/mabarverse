import React, { useEffect, useRef, useState } from 'react';
import { PlayerProfile, RoomDoc } from '../types/game';
import { rollSnakesDice } from '../lib/snakesService';
import { LUDO_COLOR_META } from '../lib/ludo';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';
import { OwnerBadge } from './OwnerBadge';
import { BotBadge } from './BotBadge';
import { Dice3D } from './Dice3D';
import { SnakesBoard } from './SnakesBoard';
import { AppleEmoji } from './AppleEmoji';

interface SnakesRoomContentProps {
  room: RoomDoc;
  profile: PlayerProfile;
}

export const SnakesRoomContent: React.FC<SnakesRoomContentProps> = ({ room, profile }) => {
  const snakes = room.snakes;
  const [rollingAnim, setRollingAnim] = useState(false);
  const [displayPos, setDisplayPos] = useState<Record<string, number>>(() => snakes?.positions ?? {});
  const prevDiceSeq = useRef<number>(snakes?.diceSeq ?? 0);
  const prevMoveSeq = useRef<number>(snakes?.lastMove?.seq ?? 0);
  const prevTurnId = useRef<string | null>(null);

  useEffect(() => {
    if (!snakes) return;
    if (snakes.diceSeq > prevDiceSeq.current) {
      prevDiceSeq.current = snakes.diceSeq;
      setRollingAnim(true);
      soundEngine.playDiceRoll();
      window.setTimeout(() => setRollingAnim(false), 620);
    }

    const mv = snakes.lastMove;
    if (mv && mv.seq > prevMoveSeq.current) {
      prevMoveSeq.current = mv.seq;
      // Step-by-step animated hopping across tiles then ladder/snake jump!
      const path: number[] = [];
      if (mv.event === 'bounce') {
        for (let i = mv.from + 1; i <= 100; i++) path.push(i);
        for (let i = 99; i >= mv.landed; i--) path.push(i);
      } else {
        for (let i = mv.from + 1; i <= mv.landed; i++) path.push(i);
      }
      if (mv.to !== mv.landed) {
        path.push(mv.to);
      }
      let stepIdx = 0;
      const timer = window.setInterval(() => {
        if (stepIdx >= path.length) {
          window.clearInterval(timer);
          setDisplayPos(snakes.positions);
          return;
        }
        const nextTile = path[stepIdx];
        const isLast = stepIdx === path.length - 1;
        setDisplayPos((prev) => ({ ...prev, [mv.playerId]: nextTile }));
        if (isLast && mv.event === 'snake') {
          soundEngine.playCapture();
        } else if (isLast && mv.event === 'ladder') {
          soundEngine.playCoin();
        } else {
          soundEngine.playPawnHop();
        }
        stepIdx++;
      }, 170);
      return () => window.clearInterval(timer);
    } else {
      setDisplayPos(snakes.positions);
    }
  }, [snakes]);

  useEffect(() => {
    if (!snakes) return;
    const activePid = snakes.turnOrder[snakes.turnIndex] ?? null;
    if (activePid && activePid !== prevTurnId.current) {
      prevTurnId.current = activePid;
      if (activePid === profile.id && room.status === 'playing') {
        soundEngine.playYourTurn();
      }
    }
  }, [snakes, profile.id, room.status]);

  if (!snakes) return null;

  const activePid = snakes.turnOrder[snakes.turnIndex];
  const isMyTurn = room.status === 'playing' && activePid === profile.id;
  const activeSeat = room.seats[activePid];

  const handleRoll = async () => {
    soundEngine.unlock();
    setRollingAnim(true);
    soundEngine.playDiceRoll();
    const res = await rollSnakesDice(room.id, profile.id);
    if (res === null) setRollingAnim(false);
  };

  return (
    <div className="mt-3 flex flex-1 flex-col gap-3">
      {/* Turn Cards */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {snakes.turnOrder.map((pid) => {
          const seat = room.seats[pid];
          if (!seat) return null;
          const isTurn = activePid === pid && room.status === 'playing';
          const meta = LUDO_COLOR_META[seat.color];
          const pos = displayPos[pid] ?? snakes.positions[pid] ?? 1;
          return (
            <div
              key={pid}
              className={`flex items-center gap-2 rounded-2xl border px-2.5 py-2 transition-all ${
                isTurn
                  ? 'scale-[1.02] border-yellow-300 bg-white/15 shadow-[0_0_20px_rgba(250,204,21,0.4)]'
                  : 'border-purple-300/20 bg-[#140930]/75 opacity-80'
              }`}
            >
              <PlayerAvatar
                gender={seat.gender}
                avatarId={seat.avatarId}
                color={seat.avatarColor}
                isOwner={seat.isOwner}
                size={34}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="truncate font-display text-xs font-bold text-white">
                    {seat.name}
                  </span>
                  {seat.isOwner && <OwnerBadge compact />}
                  {seat.isBot && <BotBadge compact />}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-200 tabular-nums">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: meta.primary }}
                  />
                  <span>Petak {pos}/100</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Move Status */}
      <div className="text-center text-xs font-bold text-purple-100/95 sm:text-sm">
        {snakes.lastMove?.note ?? `Giliran ${activeSeat?.name ?? 'pemain'} lempar dadu!`}
      </div>

      {/* 10x10 3D Snakes & Ladders Board */}
      <SnakesBoard snakes={snakes} seats={room.seats} displayPositions={displayPos} />

      {/* Bottom 3D Dice Dock */}
      <div className="glass-3d mx-auto flex w-full max-w-[460px] items-center justify-between gap-3 rounded-3xl px-4 py-3">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold text-white sm:text-base">
            {isMyTurn ? (
              <>
                Giliran Kamu! <AppleEmoji emoji="🎲" size={18} />
              </>
            ) : (
              <>Giliran {activeSeat?.name ?? 'lawan'}...</>
            )}
          </p>
          <p className="text-[11px] font-medium text-purple-200/80">
            {isMyTurn
              ? 'Tap dadu · Pas di 100 untuk menang!'
              : 'Dapat 6 bisa jalan lagi'}
          </p>
        </div>
        <Dice3D
          value={snakes.diceValue ?? 6}
          rolling={rollingAnim}
          size={58}
          disabled={!isMyTurn}
          glowColor={activeSeat ? LUDO_COLOR_META[activeSeat.color].primary : '#10b981'}
          onClick={() => void handleRoll()}
        />
      </div>
    </div>
  );
};
