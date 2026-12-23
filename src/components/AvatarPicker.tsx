import React from 'react';
import { Check } from 'lucide-react';
import { AVATAR_COLORS, Gender } from '../types/game';
import { getAvatarsByGender } from '../lib/avatarCatalog';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';

interface AvatarPickerProps {
  gender: Gender;
  selectedAvatarId: string;
  selectedColor: string;
  isOwner?: boolean;
  onSelectAvatar: (avatarId: string) => void;
  onSelectColor: (hex: string) => void;
  compact?: boolean;
}

export const AvatarPicker: React.FC<AvatarPickerProps> = ({
  gender,
  selectedAvatarId,
  selectedColor,
  isOwner = false,
  onSelectAvatar,
  onSelectColor,
  compact = false,
}) => {
  const presets = getAvatarsByGender(gender);

  return (
    <div className="space-y-4">
      {/* Avatar Grid / Swipeable Selector */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-purple-200">
            Pilih Karakter {gender === 'female' ? 'Perempuan' : 'Laki-laki'}
          </span>
          <span className="text-[11px] font-semibold text-pink-300/90">
            {presets.find((p) => p.id === selectedAvatarId)?.label ?? presets[0].label}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
          {presets.map((preset) => {
            const active = selectedAvatarId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectAvatar(preset.id);
                }}
                aria-label={`Pilih avatar ${preset.label}`}
                className={`group relative flex flex-col items-center rounded-2xl border p-2 transition-all duration-200 ${
                  active
                    ? 'scale-105 border-pink-400 bg-gradient-to-b from-fuchsia-500/30 to-indigo-600/35 shadow-[0_0_20px_rgba(236,72,153,0.6),0_4px_0_#3b0764]'
                    : 'border-purple-400/20 bg-[#12082c]/70 hover:border-purple-300/55 hover:bg-white/10'
                }`}
              >
                <PlayerAvatar
                  gender={gender}
                  avatarId={preset.id}
                  color={selectedColor}
                  isOwner={isOwner && active}
                  size={compact ? 48 : 54}
                  className={active ? 'drop-shadow-[0_0_12px_rgba(251,191,36,0.45)]' : ''}
                />
                <span
                  className={`mt-1.5 font-display text-[11px] font-bold ${
                    active ? 'text-white' : 'text-purple-200/80'
                  }`}
                >
                  {preset.label}
                </span>
                {active && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-white bg-pink-500 text-white shadow-md">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Avatar Background Colors */}
      <div>
        <span className="mb-2 block text-xs font-bold text-purple-200">
          Warna Latar Avatar
        </span>
        <div className="flex items-center justify-between gap-2">
          {AVATAR_COLORS.map((c) => {
            const selected = selectedColor === c.hex;
            return (
              <button
                key={c.id}
                type="button"
                aria-label={`Warna ${c.label}`}
                title={c.label}
                onClick={() => {
                  soundEngine.playClick();
                  onSelectColor(c.hex);
                }}
                className={`flex flex-1 flex-col items-center gap-1 rounded-xl border py-1.5 transition-all ${
                  selected
                    ? 'scale-105 border-white/80 bg-white/15 shadow-[0_0_14px_rgba(255,255,255,0.4)]'
                    : 'border-transparent hover:bg-white/5'
                }`}
              >
                <span
                  className="h-7 w-7 rounded-full border-2 border-white/50 sm:h-8 sm:w-8"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${c.light}, ${c.hex} 58%, ${c.dark})`,
                  }}
                />
                <span className="text-[10px] font-bold text-purple-100/90">{c.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
