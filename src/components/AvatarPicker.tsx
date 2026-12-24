import React, { useMemo, useState } from 'react';
import { Check, Crown, Frame, Palette, Shuffle, Sparkles } from 'lucide-react';
import { Gender } from '../types/game';
import {
  ACCESSORY_STYLES,
  BG_PALETTES,
  BG_STYLES,
  ChibiAvatarConfig,
  encodeAvatarConfig,
  EYE_STYLES,
  generateRandomAvatarConfig,
  getAvailableBorders,
  getAvatarsByGender,
  HAIR_COLORS,
  HAIR_STYLES,
  OUTFIT_COLORS,
  OUTFIT_STYLES,
  OWNER_AVATAR_PRESETS,
  parseSpecialOwnerAvatar,
  resolveAvatarConfig,
  resolveEffectiveBorderStyle,
  setBorderOnAvatarId,
  SKIN_TONES,
} from '../lib/avatarCatalog';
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
  const [tab, setTab] = useState<'preset' | 'border' | 'custom'>('preset');
  const presets = getAvatarsByGender(gender);
  const availableBorders = useMemo(() => getAvailableBorders(isOwner), [isOwner]);
  const activeBorderId = useMemo(
    () => resolveEffectiveBorderStyle(selectedAvatarId, gender, isOwner),
    [selectedAvatarId, gender, isOwner]
  );
  const activeSpecial = useMemo(
    () => (isOwner ? parseSpecialOwnerAvatar(selectedAvatarId) : null),
    [selectedAvatarId, isOwner]
  );

  const currentCfg = useMemo(
    () => resolveAvatarConfig(selectedAvatarId, gender, isOwner),
    [selectedAvatarId, gender, isOwner]
  );

  const applyCustom = (patch: Partial<ChibiAvatarConfig>) => {
    soundEngine.playClick();
    if (patch.borderStyle !== undefined && Object.keys(patch).length === 1) {
      onSelectAvatar(setBorderOnAvatarId(selectedAvatarId, gender, patch.borderStyle, isOwner));
      return;
    }
    const next: ChibiAvatarConfig = { ...currentCfg, ...patch, gender };
    onSelectAvatar(encodeAvatarConfig(next));
    // Sync legacy avatarColor accent with chosen background palette
    const pal = BG_PALETTES[next.bgPalette];
    if (pal && patch.bgPalette !== undefined) {
      onSelectColor(pal.from);
    }
  };

  const handleRandomize = () => {
    soundEngine.playCoin();
    const rand = generateRandomAvatarConfig(gender, isOwner);
    onSelectAvatar(encodeAvatarConfig(rand));
    const pal = BG_PALETTES[rand.bgPalette];
    if (pal) onSelectColor(pal.from);
  };

  return (
    <div className="space-y-3.5">
      {/* Large Live Animated Preview + Randomize Button */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-purple-300/25 bg-black/25 pb-3.5 pt-7">
        <PlayerAvatar
          gender={gender}
          avatarId={selectedAvatarId}
          color={selectedColor}
          isOwner={isOwner}
          size={compact ? 92 : 106}
          live
        />
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={handleRandomize}
            className="btn-3d btn-3d-gold inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3.5 py-1 font-display text-xs font-bold"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Acak Lucu
          </button>
        </div>
      </div>

      {/* Mode Switch: Preset | Border | Kustom */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-black/35 p-1">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setTab('preset');
          }}
          className={`flex min-h-[36px] items-center justify-center gap-1 rounded-xl font-display text-xs font-bold transition ${
            tab === 'preset'
              ? 'bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white shadow'
              : 'text-purple-200/80 hover:text-white'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Preset
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setTab('border');
          }}
          className={`flex min-h-[36px] items-center justify-center gap-1 rounded-xl font-display text-xs font-bold transition ${
            tab === 'border'
              ? 'bg-gradient-to-r from-amber-500 to-pink-500 text-white shadow'
              : 'text-purple-200/80 hover:text-white'
          }`}
        >
          <Frame className="h-3.5 w-3.5" />
          Border
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setTab('custom');
          }}
          className={`flex min-h-[36px] items-center justify-center gap-1 rounded-xl font-display text-xs font-bold transition ${
            tab === 'custom'
              ? 'bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow'
              : 'text-purple-200/80 hover:text-white'
          }`}
        >
          <Palette className="h-3.5 w-3.5" />
          Kustom
        </button>
      </div>

      {tab === 'preset' ? (
        <div className="space-y-3 pt-1">
          {/* Owner-Exclusive Legendary Avatars (Spider-Man & Raja Owner) */}
          {isOwner && (
            <div className="rounded-2xl border border-amber-300/45 bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-amber-500/15 p-2.5">
              <div className="mb-2 flex items-center justify-center gap-1.5 text-[11px] font-bold text-amber-200">
                <Crown className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                <span>Khusus Owner Faiz</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {OWNER_AVATAR_PRESETS.map((op) => {
                  const active = activeSpecial?.kind === op.kind;
                  return (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playCoin();
                        onSelectAvatar(op.id);
                        onSelectColor(op.bgColor);
                      }}
                      className={`relative flex items-center gap-2.5 rounded-2xl border px-3 pb-2.5 pt-3.5 text-left transition ${
                        active
                          ? 'border-amber-300 bg-amber-500/25 shadow-[0_0_18px_rgba(251,191,36,0.5)]'
                          : 'border-amber-300/25 bg-[#160b2e]/85 hover:border-amber-300/60'
                      }`}
                    >
                      <PlayerAvatar
                        gender={gender}
                        avatarId={op.id}
                        color={op.bgColor}
                        isOwner
                        size={42}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-xs font-bold text-yellow-100">
                          {op.label}
                        </p>
                        <p className="text-[10px] font-semibold text-amber-200/80">
                          {op.subtitle}
                        </p>
                      </div>
                      {active && (
                        <span className="absolute -right-1 -top-1 z-30 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-amber-500 text-amber-950">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-5 gap-x-2 gap-y-3 pt-0.5">
            {presets.map((preset) => {
              const active = selectedAvatarId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectAvatar(preset.id);
                    const pal = BG_PALETTES[preset.config.bgPalette];
                    if (pal) onSelectColor(pal.from);
                  }}
                  aria-label={`Pilih avatar ${preset.label}`}
                  className={`group relative flex flex-col items-center rounded-2xl border px-1 pb-1.5 pt-2.5 transition-transform duration-150 ${
                    active
                      ? 'scale-105 border-pink-400 bg-fuchsia-500/25 shadow-[0_0_16px_rgba(236,72,153,0.55)]'
                      : 'border-purple-400/20 bg-[#12082c]/70 hover:border-purple-300/55'
                  }`}
                >
                  <PlayerAvatar
                    gender={gender}
                    avatarId={preset.id}
                    color={BG_PALETTES[preset.config.bgPalette]?.from ?? selectedColor}
                    isOwner={isOwner && active}
                    size={compact ? 38 : 42}
                  />
                  <span className={`mt-2 truncate text-[10px] font-bold ${active ? 'text-white' : 'text-purple-200/80'}`}>
                    {preset.label}
                  </span>
                  {active && (
                    <span className="absolute -right-1 -top-1 z-30 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-pink-500 text-white">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : tab === 'border' ? (
        <div className="thin-scroll grid max-h-[260px] grid-cols-2 gap-2.5 overflow-y-auto rounded-2xl border border-purple-400/20 bg-black/25 p-3">
          {availableBorders.map((b) => {
            const active = activeBorderId === b.id;
            const previewAvatarId = setBorderOnAvatarId(selectedAvatarId, gender, b.id, isOwner);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => applyCustom({ borderStyle: b.id })}
                aria-label={`Pilih border ${b.label}`}
                className={`relative flex items-center gap-3 overflow-hidden rounded-2xl border px-3 pb-2.5 pt-3.5 text-left transition ${
                  active
                    ? b.ownerOnly
                      ? 'border-amber-300 bg-amber-500/25 shadow-[0_0_16px_rgba(251,191,36,0.5)]'
                      : 'border-pink-400 bg-fuchsia-500/25 shadow-[0_0_16px_rgba(236,72,153,0.45)]'
                    : b.ownerOnly
                      ? 'border-amber-300/35 bg-amber-500/10 hover:border-amber-300/70'
                      : 'border-purple-300/20 bg-[#12082c]/75 hover:border-purple-300/55'
                }`}
              >
                <div
                  className="pointer-events-none absolute left-2 top-1/2 h-14 w-14 -translate-y-1/2 rounded-full blur-xl opacity-70"
                  style={{ background: b.aura }}
                />
                <div className="relative z-10 shrink-0 pl-1">
                  <PlayerAvatar
                    gender={gender}
                    avatarId={previewAvatarId}
                    color={selectedColor}
                    isOwner={isOwner}
                    size={42}
                  />
                </div>
                <div className="relative z-10 min-w-0">
                  <p className={`truncate font-display text-[11px] font-bold ${active ? 'text-white' : b.ownerOnly ? 'text-amber-100' : 'text-purple-100'}`}>
                    {b.label}
                  </p>
                  <p className={`mt-0.5 text-[10px] font-semibold ${b.ownerOnly ? 'text-amber-300' : b.tag === 'COWO' ? 'text-sky-300' : b.tag === 'CEWE' ? 'text-pink-300' : 'text-purple-300/80'}`}>
                    {b.ownerOnly ? 'OWNER' : b.tag ?? b.subtitle}
                  </p>
                </div>
                {active && (
                  <span className="absolute -right-1 -top-1 z-30 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-pink-500 text-white">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="thin-scroll max-h-[260px] space-y-3 overflow-y-auto rounded-2xl border border-purple-400/20 bg-black/25 p-3">
          {/* Skin Tone */}
          <SwatchRow
            label="Warna Kulit"
            items={SKIN_TONES.map((s) => ({ id: s.id, color: s.base, label: s.label }))}
            selected={currentCfg.skin}
            onSelect={(id) => applyCustom({ skin: id })}
          />

          {/* Hair Style */}
          <ChipRow
            label="Gaya Rambut"
            items={HAIR_STYLES}
            selected={currentCfg.hairStyle}
            onSelect={(id) => applyCustom({ hairStyle: id })}
          />

          {/* Hair Color */}
          <SwatchRow
            label="Warna Rambut"
            items={HAIR_COLORS.map((c) => ({ id: c.id, color: c.hex, label: c.label }))}
            selected={currentCfg.hairColor}
            onSelect={(id) => applyCustom({ hairColor: id })}
          />

          {/* Eye Style */}
          <ChipRow
            label="Bentuk Mata"
            items={EYE_STYLES}
            selected={currentCfg.eyeStyle}
            onSelect={(id) => applyCustom({ eyeStyle: id, eyeColor: 1 })}
          />

          {/* Rosy Blush Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-purple-200">Pipi Merona</span>
            <button
              type="button"
              onClick={() => applyCustom({ blush: !currentCfg.blush })}
              className={`rounded-xl border px-3 py-1 text-[11px] font-bold transition ${
                currentCfg.blush
                  ? 'border-pink-400 bg-pink-500/30 text-pink-100'
                  : 'border-white/15 bg-white/5 text-purple-300'
              }`}
            >
              {currentCfg.blush ? 'Nyala' : 'Mati'}
            </button>
          </div>

          {/* Outfit Style */}
          <ChipRow
            label="Pakaian"
            items={OUTFIT_STYLES}
            selected={currentCfg.outfitStyle}
            onSelect={(id) => applyCustom({ outfitStyle: id })}
          />

          {/* Outfit Color */}
          <SwatchRow
            label="Warna Pakaian"
            items={OUTFIT_COLORS.map((c) => ({ id: c.id, color: c.hex, label: c.label }))}
            selected={currentCfg.outfitColor}
            onSelect={(id) => applyCustom({ outfitColor: id })}
          />

          {/* Accessory */}
          <ChipRow
            label="Aksesoris"
            items={ACCESSORY_STYLES}
            selected={currentCfg.accessory}
            onSelect={(id) => applyCustom({ accessory: id })}
          />

          {currentCfg.accessory !== 0 && (
            <SwatchRow
              label="Warna Aksesoris"
              items={OUTFIT_COLORS.map((c) => ({ id: c.id, color: c.hex, label: c.label }))}
              selected={currentCfg.accessoryColor}
              onSelect={(id) => applyCustom({ accessoryColor: id })}
            />
          )}

          {/* Background Style */}
          <ChipRow
            label="Latar Belakang"
            items={BG_STYLES}
            selected={currentCfg.bgStyle}
            onSelect={(id) => applyCustom({ bgStyle: id })}
          />

          {/* Background Palette */}
          <SwatchRow
            label="Warna Latar"
            items={BG_PALETTES.map((b) => ({
              id: b.id,
              color: `linear-gradient(135deg, ${b.from}, ${b.mid})`,
              label: b.label,
            }))}
            selected={currentCfg.bgPalette}
            onSelect={(id) => applyCustom({ bgPalette: id })}
          />
        </div>
      )}
    </div>
  );
};

const ChipRow: React.FC<{
  label: string;
  items: ReadonlyArray<{ id: number; label: string }>;
  selected: number;
  onSelect: (id: number) => void;
}> = ({ label, items, selected, onSelect }) => (
  <div>
    <span className="mb-1.5 block text-[11px] font-bold text-purple-200">{label}</span>
    <div className="flex flex-wrap gap-1.5">
      {items.map((it) => {
        const active = selected === it.id;
        return (
          <button
            key={it.id}
            type="button"
            onClick={() => onSelect(it.id)}
            className={`rounded-xl border px-2.5 py-1 text-[11px] font-bold transition ${
              active
                ? 'border-pink-400 bg-fuchsia-500/35 text-white shadow-[0_0_10px_rgba(236,72,153,0.4)]'
                : 'border-white/15 bg-white/5 text-purple-200/85 hover:bg-white/10'
            }`}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  </div>
);

const SwatchRow: React.FC<{
  label: string;
  items: ReadonlyArray<{ id: number; color: string; label: string }>;
  selected: number;
  onSelect: (id: number) => void;
}> = ({ label, items, selected, onSelect }) => (
  <div>
    <span className="mb-1.5 block text-[11px] font-bold text-purple-200">{label}</span>
    <div className="flex flex-wrap gap-2">
      {items.map((it) => {
        const active = selected === it.id;
        return (
          <button
            key={it.id}
            type="button"
            title={it.label}
            aria-label={`${label} ${it.label}`}
            onClick={() => onSelect(it.id)}
            className={`h-7 w-7 rounded-full border-2 transition-transform ${
              active
                ? 'scale-110 border-white shadow-[0_0_12px_rgba(255,255,255,0.65)]'
                : 'border-white/30 hover:scale-105'
            }`}
            style={{ background: it.color }}
          />
        );
      })}
    </div>
  </div>
);
