import React, { useMemo, useState } from 'react';
import { Check, Crown, Frame, X } from 'lucide-react';
import { PlayerProfile } from '../types/game';
import {
  BORDER_CATEGORIES,
  BorderCategory,
  BorderStyleItem,
  getAvailableBorders,
  resolveEffectiveBorderStyle,
  setBorderOnAvatarId,
} from '../lib/avatarCatalog';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';

interface BorderPickerModalProps {
  profile: PlayerProfile;
  onClose: () => void;
  onSaveBorder: (nextAvatarId: string) => void;
}

// Soft pastel-white card backgrounds matching the bright showcase screenshots so glowing 3D rings POP!
function getShowcaseCardBg(b: BorderStyleItem): string {
  if (b.ownerOnly) {
    return b.id === 34
      ? 'linear-gradient(180deg, #eff6ff 0%, #ffffff 56%, #ffe4e6 100%)'
      : 'linear-gradient(180deg, #fefce8 0%, #ffffff 58%, #f3e8ff 100%)';
  }
  switch (b.category) {
    case 'Cewe':
      return 'linear-gradient(180deg, #fff1f5 0%, #ffffff 65%, #fce7f3 100%)';
    case 'Cowo':
      return 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 65%, #fff7ed 100%)';
    case 'Lucu':
      return 'linear-gradient(180deg, #fffbeb 0%, #ffffff 65%, #fdf2f8 100%)';
    case 'Game':
      return 'linear-gradient(180deg, #f0fdfa 0%, #ffffff 65%, #fdf4ff 100%)';
    case '3D':
      return 'linear-gradient(180deg, #f8fafc 0%, #ffffff 62%, #e0f2fe 100%)';
    case 'Hero':
      return 'linear-gradient(180deg, #fefce8 0%, #ffffff 65%, #f1f5f9 100%)';
    case 'Couple':
      return b.tag === 'COWO'
        ? 'linear-gradient(180deg, #eff6ff 0%, #ffffff 65%, #fefce8 100%)'
        : 'linear-gradient(180deg, #fff1f5 0%, #ffffff 65%, #fefce8 100%)';
    case 'Event':
      return 'linear-gradient(180deg, #f0fdf4 0%, #ffffff 65%, #fef2f2 100%)';
    default:
      return 'linear-gradient(180deg, #f8fafc 0%, #ffffff 65%, #f1f5f9 100%)';
  }
}

export const BorderPickerModal: React.FC<BorderPickerModalProps> = ({
  profile,
  onClose,
  onSaveBorder,
}) => {
  const borders = useMemo(() => getAvailableBorders(profile.isOwner), [profile.isOwner]);
  const categories = useMemo(
    () => (profile.isOwner ? BORDER_CATEGORIES : BORDER_CATEGORIES.filter((c) => c !== 'Owner')),
    [profile.isOwner]
  );

  const initialBorder = useMemo(
    () => resolveEffectiveBorderStyle(profile.avatarId, profile.gender, profile.isOwner),
    [profile.avatarId, profile.gender, profile.isOwner]
  );
  const [selectedBorder, setSelectedBorder] = useState<number>(initialBorder);
  const [activeCategory, setActiveCategory] = useState<BorderCategory>('Semua');

  const filteredBorders = useMemo(() => {
    if (activeCategory === 'Semua') {
      if (profile.isOwner) {
        return [...borders].sort((a, b) => Number(Boolean(b.ownerOnly)) - Number(Boolean(a.ownerOnly)));
      }
      return borders;
    }
    return borders.filter((b) => b.category === activeCategory);
  }, [activeCategory, borders, profile.isOwner]);

  const previewAvatarId = useMemo(
    () => setBorderOnAvatarId(profile.avatarId, profile.gender, selectedBorder, profile.isOwner),
    [profile.avatarId, profile.gender, selectedBorder, profile.isOwner]
  );

  const selectedMeta = useMemo(
    () => borders.find((b) => b.id === selectedBorder) ?? borders[0],
    [borders, selectedBorder]
  );

  const handleEquip = (borderId: number) => {
    soundEngine.unlock();
    soundEngine.playCoin();
    setSelectedBorder(borderId);
    const nextAvatarId = setBorderOnAvatarId(
      profile.avatarId,
      profile.gender,
      borderId,
      profile.isOwner
    );
    onSaveBorder(nextAvatarId);
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#090418]/85 px-2 py-3 backdrop-blur-md sm:p-5">
      <div className="animate-pop-in flex max-h-[94dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-purple-400/35 bg-[#0e1024] shadow-[0_24px_64px_rgba(0,0,0,0.75)]">
        {/* Crisp Dark Header Bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#121631] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow">
              <Frame className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold tracking-tight text-white">
                BORDER <span className="text-sky-400">PROFIL</span>
              </h2>
              <p className="text-[11px] font-medium text-slate-300">
                Profilmu memakai {borders.length} border 3D berkilau
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pilihan border"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Bright Showcase Preview of YOUR Profile wearing the active border */}
        <div
          className="relative flex items-center gap-4 border-b border-slate-200 px-4 py-3.5 sm:px-5"
          style={{ background: selectedMeta ? getShowcaseCardBg(selectedMeta) : '#ffffff' }}
        >
          <div className="relative shrink-0 py-1.5 pl-2 pr-1">
            <PlayerAvatar
              gender={profile.gender}
              avatarId={previewAvatarId}
              color={profile.avatarColor}
              isOwner={profile.isOwner}
              size={72}
              live
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="truncate font-display text-base font-extrabold text-slate-900">
                {selectedMeta?.label}
              </h3>
              {selectedMeta?.tag === 'OWNER' && (
                <span className="rounded bg-amber-400 px-2 py-0.5 text-[9px] font-extrabold text-amber-950">
                  OWNER
                </span>
              )}
              {selectedMeta?.tag === 'COWO' && (
                <span className="rounded bg-sky-100 px-2 py-0.5 text-[9px] font-extrabold text-sky-700 ring-1 ring-sky-300">
                  COWO
                </span>
              )}
              {selectedMeta?.tag === 'CEWE' && (
                <span className="rounded bg-pink-100 px-2 py-0.5 text-[9px] font-extrabold text-pink-700 ring-1 ring-pink-300">
                  CEWE
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-slate-500">
              Sedang dipakai oleh <strong className="text-slate-800">{profile.name}</strong>
            </p>
          </div>
        </div>

        {/* Scrollable Category Pills */}
        <div className="thin-scroll flex gap-1.5 overflow-x-auto border-b border-white/10 bg-[#121631] px-3 py-2.5">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveCategory(cat);
                }}
                className={`shrink-0 rounded-full px-3 py-1.5 font-display text-[11px] font-bold transition ${
                  active
                    ? cat === 'Owner'
                      ? 'bg-amber-400 text-amber-950 shadow'
                      : 'bg-sky-500 text-white shadow'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {cat === 'Owner' ? '👑 Owner' : cat}
              </button>
            );
          })}
        </div>

        {/* 2-Column BRIGHT Showcase Card Grid — exact match to reference screenshots! */}
        <div className="thin-scroll grid flex-1 grid-cols-2 gap-3 overflow-y-auto bg-[#0b1022] p-3 sm:gap-3.5 sm:p-4">
          {filteredBorders.map((b) => {
            const isEquipped = selectedBorder === b.id;
            const itemAvatarId = setBorderOnAvatarId(
              profile.avatarId,
              profile.gender,
              b.id,
              profile.isOwner
            );

            return (
              <div
                key={b.id}
                onClick={() => handleEquip(b.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleEquip(b.id);
                  }
                }}
                style={{ background: getShowcaseCardBg(b) }}
                className={`group relative flex cursor-pointer flex-col items-center justify-between overflow-hidden rounded-3xl px-2.5 pb-3 pt-7 text-center shadow-[0_6px_18px_rgba(0,0,0,0.35)] transition-transform active:scale-[0.98] ${
                  isEquipped
                    ? 'ring-3 ring-sky-400'
                    : 'ring-1 ring-white/40 hover:ring-2 hover:ring-sky-300/80'
                }`}
              >
                {/* YOUR actual profile avatar wearing this border in big 3D showcase! */}
                <div className="relative z-10 mb-6 flex items-center justify-center">
                  <PlayerAvatar
                    gender={profile.gender}
                    avatarId={itemAvatarId}
                    color={profile.avatarColor}
                    isOwner={profile.isOwner}
                    size={78}
                  />
                </div>

                {/* Bold Dark Uppercase Title + Category Tags */}
                <div className="relative z-10 flex w-full flex-col items-center px-1">
                  <div className="flex flex-wrap items-center justify-center gap-1">
                    <h3 className="font-display text-[13px] font-extrabold leading-tight tracking-tight text-slate-900">
                      {b.label}
                    </h3>
                    {b.tag === 'COWO' && (
                      <span className="rounded bg-sky-100 px-1.5 py-[1px] text-[9px] font-extrabold text-sky-700 ring-1 ring-sky-300">
                        COWO
                      </span>
                    )}
                    {b.tag === 'CEWE' && (
                      <span className="rounded bg-pink-100 px-1.5 py-[1px] text-[9px] font-extrabold text-pink-700 ring-1 ring-pink-300">
                        CEWE
                      </span>
                    )}
                  </div>

                  {b.tag === 'OWNER' && (
                    <span className="mt-1 inline-block rounded bg-amber-400 px-2 py-0.5 text-[9px] font-extrabold text-amber-950 shadow-sm">
                      OWNER
                    </span>
                  )}

                  <p
                    className={`mt-1 text-[11px] font-bold ${
                      b.tag === 'COWO'
                        ? 'uppercase text-blue-700'
                        : b.tag === 'CEWE'
                          ? 'uppercase text-rose-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {b.subtitle}
                  </p>
                </div>

                {/* Crisp Bottom Action Button */}
                <div className="relative z-10 mt-3 w-full">
                  {isEquipped ? (
                    <div className="flex min-h-[36px] w-full items-center justify-center gap-1 rounded-full border border-indigo-200 bg-white px-3 py-1.5 font-display text-xs font-extrabold text-indigo-700 shadow-sm">
                      <Check className="h-3.5 w-3.5 stroke-[2.6]" />
                      <span>Dipakai</span>
                    </div>
                  ) : profile.isOwner ? (
                    <div className="flex min-h-[36px] w-full items-center justify-center gap-1 rounded-full bg-gradient-to-b from-sky-500 to-blue-600 px-2.5 py-1.5 font-display text-[11px] font-extrabold tracking-wide text-white shadow-[0_3px_0_#1e40af]">
                      <Crown className="h-3.5 w-3.5 fill-yellow-300 text-yellow-300" />
                      <span>GRATIS - OWNER</span>
                    </div>
                  ) : (
                    <div className="flex min-h-[36px] w-full items-center justify-center gap-1 rounded-full bg-gradient-to-b from-sky-500 to-blue-600 px-3 py-1.5 font-display text-xs font-extrabold tracking-wide text-white shadow-[0_3px_0_#1e40af]">
                      <span>PAKAI</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Close Footer */}
        <div className="border-t border-white/10 bg-[#121631] px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-3d btn-3d-cyan flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl py-2.5 font-display text-sm font-extrabold text-white"
          >
            <Check className="h-4 w-4" />
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
