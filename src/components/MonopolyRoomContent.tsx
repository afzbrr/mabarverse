import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Building2, Check, Home, KeyRound, ShieldAlert, X } from 'lucide-react';
import { PlayerProfile, RoomDoc } from '../types/game';
import {
  applyMonopolyCard,
  buildHouse,
  buyOfferedProperty,
  endMonopolyTurn,
  getBuildableTiles,
  payJailBail,
  rollMonopolyDice,
  skipBuyProperty,
} from '../lib/monopolyService';
import {
  calculateTileRent,
  MONOPOLY_JAIL_BAIL,
  MONOPOLY_TILES,
} from '../lib/monopolyData';
import { LUDO_COLOR_META } from '../lib/ludo';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';
import { OwnerBadge } from './OwnerBadge';
import { BotBadge } from './BotBadge';
import { Dice3D } from './Dice3D';
import { MonopolyBoard } from './MonopolyBoard';
import { AppleEmoji } from './AppleEmoji';

interface MonopolyRoomContentProps {
  room: RoomDoc;
  profile: PlayerProfile;
}

export const MonopolyRoomContent: React.FC<MonopolyRoomContentProps> = ({ room, profile }) => {
  const m = room.monopoly;
  const [rollingAnim, setRollingAnim] = useState(false);
  const [inspectTileIdx, setInspectTileIdx] = useState<number | null>(null);
  const prevDiceSeq = useRef<number>(m?.diceSeq ?? 0);

  useEffect(() => {
    if (!m) return;
    if (m.diceSeq > prevDiceSeq.current) {
      prevDiceSeq.current = m.diceSeq;
      setRollingAnim(true);
      soundEngine.playDiceRoll();
      window.setTimeout(() => setRollingAnim(false), 620);
    }
  }, [m?.diceSeq]);

  if (!m) return null;

  const activePid = m.turnOrder[m.turnIndex];
  const isMyTurn = room.status === 'playing' && activePid === profile.id;
  const activeSeat = room.seats[activePid];
  const buildable = isMyTurn ? getBuildableTiles(m, profile.id) : [];
  const offerTile = m.activeOfferTile !== null ? MONOPOLY_TILES[m.activeOfferTile] : null;
  const inspectTile = inspectTileIdx !== null ? MONOPOLY_TILES[inspectTileIdx] : null;
  const inspectProp = inspectTile ? m.properties[String(inspectTile.index)] : null;

  const handleRoll = async () => {
    soundEngine.unlock();
    setRollingAnim(true);
    soundEngine.playDiceRoll();
    await rollMonopolyDice(room.id, profile.id);
  };

  return (
    <div className="mt-3 flex flex-1 flex-col gap-3">
      {/* Players Cash & Property Summary Cards */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {m.turnOrder.map((pid) => {
          const seat = room.seats[pid];
          if (!seat) return null;
          const isTurn = activePid === pid && room.status === 'playing';
          const bankrupt = m.bankruptIds.includes(pid);
          const meta = LUDO_COLOR_META[seat.color];
          const propCount = Object.values(m.properties).filter((p) => p.ownerId === pid).length;
          const inJail = (m.jailTurns[pid] ?? 0) > 0;
          return (
            <div
              key={pid}
              className={`flex items-center gap-2 rounded-2xl border px-2.5 py-2 transition ${
                bankrupt
                  ? 'border-rose-500/30 bg-rose-950/35 opacity-55'
                  : isTurn
                    ? 'scale-[1.02] border-yellow-300 bg-white/15 shadow-[0_0_20px_rgba(250,204,21,0.4)]'
                    : 'border-purple-300/20 bg-[#140930]/75 opacity-85'
              }`}
            >
              <PlayerAvatar
                gender={seat.gender}
                avatarId={seat.avatarId}
                color={seat.avatarColor}
                isOwner={seat.isOwner}
                size={32}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="truncate font-display text-xs font-bold text-white">
                    {seat.name}
                  </span>
                  {seat.isOwner && <OwnerBadge compact />}
                  {seat.isBot && <BotBadge compact />}
                </div>
                <p className="text-[10px] font-bold text-yellow-200 tabular-nums">
                  {bankrupt ? 'BANGKRUT' : `${(m.cash[pid] ?? 0).toLocaleString('id-ID')}`}
                </p>
                <div className="flex items-center gap-1 text-[9px] font-semibold text-purple-200/80">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: meta.primary }}
                  />
                  <span>{propCount} Kota</span>
                  {inJail && <span className="text-rose-300">· Penjara</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 40-Tile Indonesian City Monopoly Board */}
      <MonopolyBoard
        monopoly={m}
        seats={room.seats}
        onSelectTile={(idx) => {
          soundEngine.playClick();
          setInspectTileIdx(idx);
        }}
      />

      {/* Action Dock */}
      <div className="glass-3d mx-auto flex w-full max-w-[490px] flex-col gap-3 rounded-3xl px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold text-white">
              {isMyTurn ? (
                <>
                  Giliran Kamu! <AppleEmoji emoji="🏙️" size={16} />
                </>
              ) : (
                <>Giliran {activeSeat?.name ?? 'pemain'}...</>
              )}
            </p>
            <p className="truncate text-[11px] font-medium text-purple-200/85">
              {isMyTurn
                ? m.phase === 'roll'
                  ? 'Tap dua dadu untuk jalan'
                  : m.phase === 'jail_choice'
                    ? 'Di penjara! Bayar 500 / pakai kartu / lempar kembar'
                    : m.phase === 'end_turn'
                      ? m.rolledDouble
                        ? 'Dapat dadu kembar! Lanjut lempar lagi'
                        : 'Bangun rumah atau akhiri giliran'
                      : 'Ambil keputusan di pop-up!'
                : 'Tap petak di papan untuk info harga & sewa'}
            </p>
          </div>

          {/* Twin 3D Dice */}
          <div className="flex shrink-0 items-center -space-x-2">
            <Dice3D
              value={m.dice1}
              rolling={rollingAnim}
              size={40}
              disabled={!isMyTurn || (m.phase !== 'roll' && m.phase !== 'jail_choice')}
              onClick={() => void handleRoll()}
            />
            <Dice3D
              value={m.dice2}
              rolling={rollingAnim}
              size={40}
              disabled={!isMyTurn || (m.phase !== 'roll' && m.phase !== 'jail_choice')}
              onClick={() => void handleRoll()}
            />
          </div>
        </div>

        {/* Turn Buttons */}
        {isMyTurn && (
          <div className="flex flex-wrap items-center gap-2">
            {m.phase === 'jail_choice' && (
              <button
                type="button"
                disabled={(m.jailFreeCards[profile.id] ?? 0) === 0 && (m.cash[profile.id] ?? 0) < MONOPOLY_JAIL_BAIL}
                onClick={() => {
                  soundEngine.playCoin();
                  void payJailBail(room.id, profile.id);
                }}
                className="btn-3d btn-3d-gold flex flex-1 min-h-[42px] items-center justify-center gap-1.5 rounded-2xl px-3 py-2 font-display text-xs font-bold disabled:opacity-45"
              >
                <KeyRound className="h-4 w-4" />
                {(m.jailFreeCards[profile.id] ?? 0) > 0
                  ? 'Pakai Kartu Bebas'
                  : `Bayar Tebusan ${MONOPOLY_JAIL_BAIL}`}
              </button>
            )}

            {m.phase === 'end_turn' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  void endMonopolyTurn(room.id, profile.id);
                }}
                className="btn-3d btn-3d-primary flex flex-1 min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 font-display text-sm font-bold text-white"
              >
                <span>{m.rolledDouble ? 'Lempar Lagi (Kembar!)' : 'Akhiri Giliran'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {/* Build House/Hotel Quick Row */}
        {isMyTurn && buildable.length > 0 && (
          <div className="space-y-1.5 border-t border-purple-400/20 pt-2">
            <p className="text-[11px] font-bold text-emerald-300">
              Kamu punya 1 set warna! Bangun Rumah / Hotel:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {buildable.map((idx) => {
                const t = MONOPOLY_TILES[idx];
                const h = m.properties[String(idx)]?.houses ?? 0;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      void buildHouse(room.id, profile.id, idx);
                    }}
                    className="btn-3d btn-3d-green inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-display text-[11px] font-bold text-white"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    {t.shortName} ({h === 4 ? 'Hotel' : `R${h + 1}`}) · {t.houseCost}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Buy Property Modal */}
      {isMyTurn && m.phase === 'buy_offer' && offerTile && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md">
          <div className="glass-3d animate-pop-in w-full max-w-xs overflow-hidden rounded-3xl p-5 text-center">
            {offerTile.groupColor && (
              <div
                className="mb-3 h-4 w-full rounded-full"
                style={{ backgroundColor: offerTile.groupColor }}
              />
            )}
            <h3 className="font-display text-2xl font-bold text-white">{offerTile.name}</h3>
            <p className="mt-1 text-sm font-bold text-yellow-200 tabular-nums">
              Harga: {(offerTile.price ?? 0).toLocaleString('id-ID')}
            </p>
            {offerTile.rent && (
              <p className="mt-1 text-xs text-purple-200/85 tabular-nums">
                Sewa dasar: {offerTile.rent[0].toLocaleString('id-ID')}
              </p>
            )}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={(m.cash[profile.id] ?? 0) < (offerTile.price ?? 0)}
                onClick={() => {
                  soundEngine.playCoin();
                  void buyOfferedProperty(room.id, profile.id);
                }}
                className="btn-3d btn-3d-green flex min-h-[46px] items-center justify-center gap-1 rounded-2xl font-display text-sm font-bold text-white disabled:opacity-45"
              >
                <Check className="h-4 w-4" />
                Beli
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  void skipBuyProperty(room.id, profile.id);
                }}
                className="btn-3d btn-3d-dark min-h-[46px] rounded-2xl font-display text-sm font-bold text-purple-100"
              >
                Lewati
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chance / Community Chest Card Reveal Modal */}
      {isMyTurn && m.phase === 'card_reveal' && m.activeCard && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md">
          <div className="glass-3d animate-pop-in w-full max-w-xs rounded-3xl p-6 text-center">
            <div
              className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl ${
                m.activeCard.kind === 'kesempatan'
                  ? 'bg-gradient-to-br from-pink-400 to-fuchsia-600'
                  : 'bg-gradient-to-br from-sky-400 to-blue-600'
              }`}
            >
              <ShieldAlert className="h-7 w-7 text-white" />
            </div>
            <p className="text-[11px] font-bold tracking-wider text-purple-200 uppercase">
              {m.activeCard.kind === 'kesempatan' ? 'Kartu Kesempatan' : 'Dana Umum'}
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">
              {m.activeCard.title}
            </h3>
            <p className="mt-2 text-sm text-purple-100/90">{m.activeCard.description}</p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playCard();
                void applyMonopolyCard(room.id, profile.id);
              }}
              className="btn-3d btn-3d-gold mt-5 flex min-h-[46px] w-full items-center justify-center rounded-2xl font-display text-sm font-bold"
            >
              OK, Jalankan!
            </button>
          </div>
        </div>
      )}

      {/* Tile Inspector Popup */}
      {inspectTile && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          onClick={() => setInspectTileIdx(null)}
        >
          <div
            className="glass-3d animate-pop-in relative w-full max-w-xs rounded-3xl p-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setInspectTileIdx(null)}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-purple-200"
            >
              <X className="h-4 w-4" />
            </button>
            {inspectTile.groupColor && (
              <div
                className="mb-3 h-4 w-full rounded-full"
                style={{ backgroundColor: inspectTile.groupColor }}
              />
            )}
            <h3 className="font-display text-xl font-bold text-white">{inspectTile.name}</h3>
            {inspectTile.price && (
              <p className="mt-1 text-xs font-bold text-yellow-200 tabular-nums">
                Harga beli: {inspectTile.price.toLocaleString('id-ID')}
              </p>
            )}
            {inspectProp ? (
              <div className="mt-3 rounded-2xl bg-white/10 p-3 text-xs text-purple-100">
                <p>
                  Pemilik: <strong>{room.seats[inspectProp.ownerId]?.name ?? '-'}</strong>
                </p>
                <p className="mt-1 flex items-center justify-center gap-1">
                  <Home className="h-3.5 w-3.5 text-emerald-300" />
                  Bangunan: {inspectProp.houses === 5 ? 'HOTEL' : `${inspectProp.houses} Rumah`}
                </p>
                <p className="mt-1 font-bold text-yellow-200 tabular-nums">
                  Sewa saat ini: {calculateTileRent(inspectTile, m.properties).toLocaleString('id-ID')}
                </p>
              </div>
            ) : (
              inspectTile.rent && (
                <div className="mt-3 rounded-2xl bg-white/10 p-3 text-xs text-purple-200 tabular-nums">
                  <p>Sewa dasar: {inspectTile.rent[0].toLocaleString('id-ID')}</p>
                  {inspectTile.houseCost && (
                    <p className="mt-1">Biaya rumah: {inspectTile.houseCost.toLocaleString('id-ID')}</p>
                  )}
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};
