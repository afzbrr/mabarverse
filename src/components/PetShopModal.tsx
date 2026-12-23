import React, { useState } from 'react';
import { Check, ShoppingBag, X } from 'lucide-react';
import { PlayerProfile } from '../types/game';
import {
  PET_ACCESSORIES,
  PET_DECORS,
  PET_FOODS,
  PetDoc,
} from '../types/pet';
import {
  buyPetShopItem,
  toggleActiveDecor,
  toggleEquipAccessory,
} from '../lib/petService';
import { soundEngine } from '../lib/sound';
import { AppleEmoji } from './AppleEmoji';
import { SpinningCoin } from './CoinIcon';

interface PetShopModalProps {
  pet: PetDoc;
  profile: PlayerProfile;
  onCoinSpend: (cost: number, label: string) => void;
  onClose: () => void;
}

type ShopTab = 'food' | 'accessory' | 'decor';

export const PetShopModal: React.FC<PetShopModalProps> = ({
  pet,
  profile,
  onCoinSpend,
  onClose,
}) => {
  const [tab, setTab] = useState<ShopTab>('food');
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const handleBuy = async (category: ShopTab, itemId: string) => {
    soundEngine.unlock();
    setBuyingId(itemId);
    setNote(null);
    const res = await buyPetShopItem({ petId: pet.id, profile, category, itemId });
    setBuyingId(null);

    if (!res.ok) {
      soundEngine.playError();
      setNote(res.error);
      return;
    }

    soundEngine.playCoin();
    onCoinSpend(res.cost, `Beli ${res.label}!`);
    setNote(`${res.label} berhasil dibeli!`);
    window.setTimeout(() => setNote(null), 2000);
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-3 py-5 backdrop-blur-md">
      <div className="glass-3d animate-pop-in flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-pink-500">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">Toko Pet</h2>
              <p className="flex items-center gap-1 text-[11px] font-bold text-yellow-200">
                <SpinningCoin size={13} />
                {profile.isOwner ? 'Gratis untuk Owner (∞)' : `${profile.coins.toLocaleString('id-ID')} Coin`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup toko"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="mt-3.5 grid grid-cols-3 gap-1.5 rounded-2xl bg-black/30 p-1">
          {(
            [
              { id: 'food' as const, label: 'Makanan' },
              { id: 'accessory' as const, label: 'Aksesoris' },
              { id: 'decor' as const, label: 'Dekorasi' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTab(t.id);
              }}
              className={`rounded-xl py-2 font-display text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-gradient-to-b from-fuchsia-500 to-indigo-600 text-white'
                  : 'text-purple-200 hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {note && (
          <div className="animate-pop-in mt-2.5 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-3 py-1.5 text-center text-xs font-bold text-emerald-100">
            {note}
          </div>
        )}

        {/* Item List */}
        <div className="thin-scroll mt-3 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
          {tab === 'food' &&
            PET_FOODS.map((f) => {
              const stock = pet.foodInventory?.[f.id] ?? 0;
              return (
                <div
                  key={f.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-purple-300/20 bg-white/5 p-3"
                >
                  <div className="flex items-center gap-3">
                    <AppleEmoji emoji={f.emoji} size={32} />
                    <div>
                      <p className="font-display text-sm font-bold text-white">
                        {f.name}{' '}
                        <span className="text-[11px] text-emerald-300">
                          (Stok: {stock})
                        </span>
                      </p>
                      <p className="text-[11px] text-purple-200/80">
                        +{f.hungerGain} Kenyang · +{f.happyGain} Senang
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={buyingId === f.id}
                    onClick={() => void handleBuy('food', f.id)}
                    className="btn-3d btn-3d-gold rounded-xl px-3 py-2 font-display text-xs font-bold whitespace-nowrap disabled:opacity-50"
                  >
                    {profile.isOwner ? 'GRATIS' : `${f.price}`}
                  </button>
                </div>
              );
            })}

          {tab === 'accessory' &&
            PET_ACCESSORIES.map((a) => {
              const owned = pet.ownedAccessories.includes(a.id);
              const equipped = pet.equippedAccessory === a.id;
              return (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-purple-300/20 bg-white/5 p-3"
                >
                  <div className="flex items-center gap-3">
                    <AppleEmoji emoji={a.emoji} size={30} />
                    <div>
                      <p className="font-display text-sm font-bold text-white">{a.name}</p>
                      <p className="text-[11px] text-purple-200/80">{a.desc}</p>
                    </div>
                  </div>

                  {owned ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        void toggleEquipAccessory(pet.id, equipped ? null : a.id);
                      }}
                      className={`btn-3d flex items-center gap-1 rounded-xl px-3 py-2 font-display text-xs font-bold ${
                        equipped ? 'btn-3d-green text-white' : 'btn-3d-dark text-purple-100'
                      }`}
                    >
                      {equipped && <Check className="h-3.5 w-3.5" />}
                      {equipped ? 'Dipakai' : 'Pakai'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={buyingId === a.id}
                      onClick={() => void handleBuy('accessory', a.id)}
                      className="btn-3d btn-3d-gold rounded-xl px-3 py-2 font-display text-xs font-bold whitespace-nowrap disabled:opacity-50"
                    >
                      {profile.isOwner ? 'GRATIS' : `${a.price}`}
                    </button>
                  )}
                </div>
              );
            })}

          {tab === 'decor' &&
            PET_DECORS.map((d) => {
              const owned = pet.ownedDecor.includes(d.id);
              const active = pet.activeDecor.includes(d.id);
              return (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-purple-300/20 bg-white/5 p-3"
                >
                  <div className="flex items-center gap-3">
                    <AppleEmoji emoji={d.emoji} size={30} />
                    <div>
                      <p className="font-display text-sm font-bold text-white">{d.name}</p>
                      <p className="text-[11px] text-purple-200/80">{d.desc}</p>
                    </div>
                  </div>

                  {owned ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        void toggleActiveDecor(pet, d.id);
                      }}
                      className={`btn-3d flex items-center gap-1 rounded-xl px-3 py-2 font-display text-xs font-bold ${
                        active ? 'btn-3d-green text-white' : 'btn-3d-dark text-purple-100'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                      {active ? 'Terpasang' : 'Pasang'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={buyingId === d.id}
                      onClick={() => void handleBuy('decor', d.id)}
                      className="btn-3d btn-3d-gold rounded-xl px-3 py-2 font-display text-xs font-bold whitespace-nowrap disabled:opacity-50"
                    >
                      {profile.isOwner ? 'GRATIS' : `${d.price}`}
                    </button>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
