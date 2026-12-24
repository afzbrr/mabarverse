import React, { useEffect, useState } from 'react';
import { ArrowRight, RefreshCw, ShieldAlert } from 'lucide-react';
import { PlayerProfile, RoomDoc, UnoCard, UnoColor } from '../types/game';
import {
  callUno,
  catchUnoForgetful,
  drawUnoCard,
  passUnoAfterDraw,
  playUnoCard,
  subscribeToUnoHand,
} from '../lib/unoService';
import { canPlayUnoCard, UNO_COLOR_META, UNO_COLORS } from '../lib/uno';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';
import { OwnerBadge } from './OwnerBadge';
import { BotBadge } from './BotBadge';
import { UnoCard3D, UnoCardBack } from './UnoCard3D';
import { AppleEmoji } from './AppleEmoji';

interface UnoRoomContentProps {
  room: RoomDoc;
  profile: PlayerProfile;
}

export const UnoRoomContent: React.FC<UnoRoomContentProps> = ({ room, profile }) => {
  const uno = room.uno;
  const [myCards, setMyCards] = useState<UnoCard[]>([]);
  const [wildPendingCardId, setWildPendingCardId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Subscribe ONLY to my own private hand document!
  useEffect(() => {
    const unsub = subscribeToUnoHand(room.id, profile.id, setMyCards);
    return unsub;
  }, [room.id, profile.id]);

  if (!uno) return null;

  const activePid = uno.turnOrder[uno.turnIndex];
  const isMyTurn = room.status === 'playing' && activePid === profile.id;
  const activeSeat = room.seats[activePid];
  const colorMeta = UNO_COLOR_META[uno.activeColor];
  const canCallUno =
    room.status === 'playing' &&
    myCards.length <= 2 &&
    myCards.length >= 1 &&
    !uno.unoCalled[profile.id];
  const canCatchOther =
    room.status === 'playing' &&
    Boolean(uno.unoVulnerableId && uno.unoVulnerableId !== profile.id);

  const handleCardClick = async (card: UnoCard) => {
    if (!isMyTurn || busy) return;
    if (!canPlayUnoCard(card, uno.topCard, uno.activeColor)) return;
    soundEngine.unlock();
    if (card.color === 'wild') {
      soundEngine.playClick();
      setWildPendingCardId(card.id);
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    soundEngine.playCard();
    const res = await playUnoCard({ roomId: room.id, playerId: profile.id, cardId: card.id });
    setBusy(false);
    if (!res.ok && res.error) {
      soundEngine.playError();
      setErrorMsg(res.error);
    }
  };

  const handlePickWildColor = async (color: Exclude<UnoColor, 'wild'>) => {
    if (!wildPendingCardId) return;
    const cardId = wildPendingCardId;
    setWildPendingCardId(null);
    setBusy(true);
    soundEngine.playCard();
    const res = await playUnoCard({
      roomId: room.id,
      playerId: profile.id,
      cardId,
      chosenColor: color,
    });
    setBusy(false);
    if (!res.ok && res.error) {
      soundEngine.playError();
      setErrorMsg(res.error);
    }
  };

  const handleDraw = async () => {
    if (!isMyTurn || busy || uno.drawnCard) return;
    soundEngine.unlock();
    setBusy(true);
    soundEngine.playCard();
    await drawUnoCard(room.id, profile.id);
    setBusy(false);
  };

  const handlePass = async () => {
    if (!isMyTurn || !uno.drawnCard || busy) return;
    setBusy(true);
    soundEngine.playClick();
    await passUnoAfterDraw(room.id, profile.id);
    setBusy(false);
  };

  const opponents = uno.turnOrder.filter((pid) => pid !== profile.id);

  return (
    <div className="mt-3 flex flex-1 flex-col gap-3">
      {/* Opponents Bar (private hands — ONLY face-down card count shown!) */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {opponents.map((pid) => {
          const seat = room.seats[pid];
          if (!seat) return null;
          const isTurn = activePid === pid;
          const count = uno.handCounts[pid] ?? 0;
          return (
            <div
              key={pid}
              className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2 transition-all ${
                isTurn
                  ? 'scale-[1.03] border-yellow-300 bg-white/15 shadow-[0_0_20px_rgba(253,224,71,0.45)]'
                  : 'border-purple-300/20 bg-[#140930]/75 opacity-85'
              }`}
            >
              <PlayerAvatar
                gender={seat.gender}
                avatarId={seat.avatarId}
                color={seat.avatarColor}
                isOwner={seat.isOwner}
                size={36}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="max-w-[82px] truncate font-display text-xs font-bold text-white">
                    {seat.name}
                  </span>
                  {seat.isOwner && <OwnerBadge compact />}
                  {seat.isBot && <BotBadge compact />}
                </div>
                <span className="text-[10px] font-bold text-purple-200/85 tabular-nums">
                  {count} kartu {uno.unoCalled[pid] && count === 1 ? '· UNO!' : ''}
                </span>
              </div>
              <div className="flex -space-x-3">
                {Array.from({ length: Math.min(3, count) }, (_, i) => (
                  <UnoCardBack key={i} small />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Event Note */}
      <p className="text-center text-xs font-bold text-purple-100 sm:text-sm">
        {uno.lastEvent}
      </p>

      {/* Center Table Zone: Draw Deck + Direction Spinner + Active Card */}
      <div className="glass-3d relative mx-auto flex w-full max-w-[460px] flex-col items-center justify-center rounded-3xl px-5 py-7">
        {/* Spinning Direction Ring */}
        <div
          className="pointer-events-none absolute inset-4 rounded-3xl border-2 border-dashed transition-colors duration-300"
          style={{ borderColor: `${colorMeta.glow}66` }}
        />
        <div className="mb-3 flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-bold text-white">
          <RefreshCw
            className={`h-3.5 w-3.5 ${uno.direction === 1 ? 'text-cyan-300' : 'text-pink-300 -scale-x-100'}`}
          />
          <span>{uno.direction === 1 ? 'Arah Kanan' : 'Arah Kiri'}</span>
          <span>·</span>
          <span
            className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-white"
            style={{ backgroundColor: colorMeta.bg }}
          />
          <span>Warna {colorMeta.name}</span>
        </div>

        <div className="flex items-center justify-center gap-7 sm:gap-10">
          {/* Draw Pile */}
          <button
            type="button"
            disabled={!isMyTurn || Boolean(uno.drawnCard) || busy}
            onClick={() => void handleDraw()}
            className="group relative transition-transform active:scale-95 disabled:opacity-60"
            aria-label="Ambil kartu dari dek"
          >
            <UnoCardBack count={uno.drawPile.length} />
            {isMyTurn && !uno.drawnCard && (
              <span className="mt-2 block text-center font-display text-[11px] font-bold text-yellow-200">
                Ambil Kartu
              </span>
            )}
          </button>

          {/* Discard Top Card */}
          <div className="relative">
            <UnoCard3D card={uno.topCard} size="lg" />
            <span className="mt-2 block text-center font-display text-[11px] font-bold text-purple-200">
              Kartu Atas
            </span>
          </div>
        </div>

        {/* UNO Call & Tangkap Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {canCallUno && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playWin();
                void callUno(room.id, profile.id);
              }}
              className="btn-3d btn-3d-gold animate-pawn-ready flex min-h-[42px] items-center gap-1.5 rounded-2xl px-4 py-2 font-display text-sm font-bold"
            >
              <span>UNO!</span>
              <AppleEmoji emoji="🔥" size={16} />
            </button>
          )}

          {canCatchOther && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playCapture();
                void catchUnoForgetful(room.id, profile.id);
              }}
              className="btn-3d btn-3d-primary flex min-h-[42px] items-center gap-1.5 rounded-2xl px-4 py-2 font-display text-sm font-bold text-white"
            >
              <ShieldAlert className="h-4 w-4" />
              Tangkap! (+2)
            </button>
          )}

          {isMyTurn && uno.drawnCard && (
            <button
              type="button"
              onClick={() => void handlePass()}
              className="btn-3d btn-3d-dark flex min-h-[42px] items-center gap-1.5 rounded-2xl px-4 py-2 font-display text-xs font-bold text-white"
            >
              Lewati Giliran
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <p className="text-center text-xs font-bold text-rose-300">{errorMsg}</p>
      )}

      {/* My 3D Fanned Curved Hand */}
      <div className="mt-auto">
        <p className="mb-1.5 text-center font-display text-xs font-bold text-purple-100">
          {isMyTurn ? (
            <>
              Giliran Kamu! Pilih kartu yang bersinar <AppleEmoji emoji="✨" size={15} />
            </>
          ) : (
            <>Menunggu {activeSeat?.name ?? 'lawan'}...</>
          )}
        </p>

        <div className="thin-scroll flex items-end justify-center overflow-x-auto px-4 pb-4 pt-6">
          <div className="flex items-end justify-center">
            {myCards.map((card, i) => {
              const total = myCards.length;
              const mid = (total - 1) / 2;
              const angle = Math.max(-18, Math.min(18, (i - mid) * (total > 8 ? 2.4 : 4)));
              const yCurve = Math.abs(i - mid) * (total > 8 ? 2 : 3.5);
              const playable =
                isMyTurn &&
                canPlayUnoCard(card, uno.topCard, uno.activeColor) &&
                (!uno.drawnCard || uno.drawnCard.id === card.id);
              const dimmed = isMyTurn && !playable;

              return (
                <div
                  key={card.id}
                  style={{
                    marginLeft: i === 0 ? 0 : total > 10 ? -24 : -14,
                    transform: `rotate(${angle}deg) translateY(${yCurve}px)`,
                    zIndex: playable ? 30 + i : i,
                  }}
                >
                  <UnoCard3D
                    card={card}
                    playable={playable}
                    dimmed={dimmed}
                    onClick={() => void handleCardClick(card)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Wild Color Picker Modal */}
      {wildPendingCardId && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md">
          <div className="glass-3d animate-pop-in w-full max-w-xs rounded-3xl p-6 text-center">
            <h3 className="font-display text-xl font-bold text-white">Pilih Warna Wild</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {UNO_COLORS.map((col) => {
                const m = UNO_COLOR_META[col];
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => void handlePickWildColor(col)}
                    className="btn-3d flex h-20 items-center justify-center rounded-2xl border-2 border-white/80 font-display text-base font-bold text-white shadow-lg"
                    style={{
                      background: `linear-gradient(155deg, ${m.glow}, ${m.bg} 60%, ${m.dark})`,
                    }}
                  >
                    {m.name}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setWildPendingCardId(null)}
              className="mt-4 w-full py-2 text-xs font-semibold text-purple-200/80"
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
