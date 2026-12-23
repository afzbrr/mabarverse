import React, { useEffect, useState } from 'react';
import { Gift, Save, X } from 'lucide-react';
import { AVATAR_COLORS, Gender, PlayerProfile } from '../types/game';
import { isReservedOwnerName } from '../lib/ownerAuth';
import { CLAIM_AMOUNT, formatRemainingTime, getClaimRemainingMs } from '../lib/storage';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';
import { OwnerBadge } from './OwnerBadge';
import { SpinningCoin } from './CoinIcon';

interface ProfileModalProps {
  profile: PlayerProfile;
  onClose: () => void;
  onSave: (updates: { name: string; gender: Gender; avatarColor: string }) => void;
  onClaimCoins: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  onClose,
  onSave,
  onClaimCoins,
}) => {
  const [name, setName] = useState(profile.name);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [remainingMs, setRemainingMs] = useState(() => getClaimRemainingMs(profile));

  useEffect(() => {
    const t = window.setInterval(() => setRemainingMs(getClaimRemainingMs(profile)), 1000);
    return () => window.clearInterval(t);
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      soundEngine.playError();
      setErrorMsg('Nama minimal 2 huruf ya!');
      return;
    }
    if (!profile.isOwner && isReservedOwnerName(trimmed)) {
      soundEngine.playError();
      setErrorMsg('Nama Faiz khusus Owner yang terverifikasi!');
      return;
    }
    soundEngine.playClick();
    onSave({ name: profile.isOwner ? profile.name : trimmed, gender, avatarColor });
    onClose();
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-md">
      <div className="glass-3d animate-pop-in relative w-full max-w-sm rounded-3xl p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup profil"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center">
          <PlayerAvatar
            gender={gender}
            color={avatarColor}
            isOwner={profile.isOwner}
            size={74}
          />
          <div className="mt-3 flex items-center gap-2">
            <h2 className="font-display text-lg font-bold text-white">{profile.name}</h2>
            {profile.isOwner && <OwnerBadge />}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-yellow-200">
            <SpinningCoin size={16} />
            <span className="tabular-nums">
              {profile.isOwner ? 'Coin Tidak Terbatas (∞)' : `${profile.coins.toLocaleString('id-ID')} Coin`}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-purple-200">
              Nama Panggilan
            </span>
            <input
              type="text"
              value={name}
              disabled={profile.isOwner}
              maxLength={20}
              onChange={(e) => {
                setName(e.target.value);
                setErrorMsg(null);
              }}
              className="w-full rounded-2xl border border-purple-400/35 bg-[#0e0624]/85 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-pink-400 disabled:opacity-65"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            {(['male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setGender(g);
                }}
                className={`btn-3d rounded-xl py-2.5 font-display text-xs font-bold ${
                  gender === g ? 'btn-3d-primary text-white' : 'btn-3d-dark text-purple-200'
                }`}
              >
                {g === 'male' ? 'Laki-laki' : 'Perempuan'}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            {AVATAR_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setAvatarColor(c.hex);
                }}
                className={`h-9 w-9 rounded-full border-2 transition-transform ${
                  avatarColor === c.hex
                    ? 'scale-110 border-white shadow-[0_0_12px_rgba(255,255,255,0.6)]'
                    : 'border-white/25 opacity-80'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          {errorMsg && (
            <p className="rounded-xl bg-rose-500/20 px-3 py-2 text-center text-xs font-semibold text-rose-200">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="btn-3d btn-3d-green flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl py-3 font-display text-sm font-bold text-white"
          >
            <Save className="h-4 w-4" />
            Simpan Profil
          </button>
        </form>

        {!profile.isOwner && (
          <button
            type="button"
            disabled={remainingMs > 0}
            onClick={() => {
              soundEngine.unlock();
              onClaimCoins();
            }}
            className={`btn-3d mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl py-2.5 font-display text-xs font-bold ${
              remainingMs > 0
                ? 'btn-3d-dark text-purple-300 opacity-70 cursor-not-allowed'
                : 'btn-3d-gold'
            }`}
          >
            <Gift className="h-4 w-4" />
            {remainingMs > 0
              ? `Klaim Coin Gratis lagi dalam ${formatRemainingTime(remainingMs)}`
              : `Klaim Coin Gratis +${CLAIM_AMOUNT}`}
          </button>
        )}
      </div>
    </div>
  );
};
