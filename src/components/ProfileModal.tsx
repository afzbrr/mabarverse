import React, { useState } from 'react';
import { Save, X } from 'lucide-react';
import { Gender, PlayerProfile } from '../types/game';
import { getDefaultAvatarId } from '../lib/avatarCatalog';
import { isReservedOwnerName } from '../lib/ownerAuth';
import { isUsernameTaken, sanitizeUsername } from '../lib/playerService';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';
import { OwnerBadge } from './OwnerBadge';
import { AvatarPicker } from './AvatarPicker';

interface ProfileModalProps {
  profile: PlayerProfile;
  onClose: () => void;
  onSave: (updates: {
    name: string;
    username?: string;
    gender: Gender;
    avatarId: string;
    avatarColor: string;
  }) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(profile.name);
  const [username, setUsername] = useState(profile.username ?? '');
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [avatarId, setAvatarId] = useState<string>(
    profile.avatarId || getDefaultAvatarId(profile.gender)
  );
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleGenderChange = (g: Gender) => {
    soundEngine.playClick();
    if (g !== gender) {
      setGender(g);
      setAvatarId(getDefaultAvatarId(g));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const cleanUser = sanitizeUsername(username);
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
    if (cleanUser.length < 3) {
      soundEngine.playError();
      setErrorMsg('Username minimal 3 karakter (huruf kecil, angka, atau _).');
      return;
    }

    if (cleanUser !== (profile.username ?? '')) {
      setSaving(true);
      const taken = await isUsernameTaken(cleanUser, profile.id);
      setSaving(false);
      if (taken) {
        soundEngine.playError();
        setErrorMsg(`Username @${cleanUser} sudah dipakai pemain lain!`);
        return;
      }
    }

    soundEngine.playClick();
    onSave({
      name: profile.isOwner ? profile.name : trimmed,
      username: cleanUser,
      gender,
      avatarId,
      avatarColor,
    });
    onClose();
  };

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-3 py-6 backdrop-blur-md">
      <div className="glass-3d animate-pop-in thin-scroll relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl p-5 sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup edit profil"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center">
          <PlayerAvatar
            gender={gender}
            avatarId={avatarId}
            color={avatarColor}
            isOwner={profile.isOwner}
            size={84}
          />
          <div className="mt-3 flex items-center gap-2">
            <h2 className="font-display text-lg font-bold text-white">Edit Profil</h2>
            {profile.isOwner && <OwnerBadge compact />}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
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
            {profile.isOwner && (
              <span className="mt-1 block text-[11px] font-medium text-amber-200/80">
                Nama Faiz terkunci untuk akun Owner.
              </span>
            )}
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-purple-200">
              Username (untuk Transfer Coin)
            </span>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-sm font-bold text-cyan-300">
                @
              </span>
              <input
                type="text"
                value={username}
                maxLength={16}
                onChange={(e) => {
                  setUsername(sanitizeUsername(e.target.value));
                  setErrorMsg(null);
                }}
                placeholder="nama_unik"
                className="w-full rounded-2xl border border-purple-400/35 bg-[#0e0624]/85 py-3 pl-8 pr-4 text-sm font-semibold text-white placeholder-purple-300/40 outline-none focus:border-cyan-400"
              />
            </div>
            <span className="mt-1 block text-[11px] font-medium text-purple-300/70">
              Huruf kecil, angka, atau garis bawah (_), 3–16 karakter.
            </span>
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            {(['male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => handleGenderChange(g)}
                className={`btn-3d rounded-xl py-2.5 font-display text-xs font-bold ${
                  gender === g ? 'btn-3d-primary text-white' : 'btn-3d-dark text-purple-200'
                }`}
              >
                {g === 'male' ? 'Laki-laki' : 'Perempuan'}
              </button>
            ))}
          </div>

          <AvatarPicker
            gender={gender}
            selectedAvatarId={avatarId}
            selectedColor={avatarColor}
            isOwner={profile.isOwner}
            onSelectAvatar={setAvatarId}
            onSelectColor={setAvatarColor}
            compact
          />

          {errorMsg && (
            <p className="rounded-xl bg-rose-500/20 px-3 py-2 text-center text-xs font-semibold text-rose-200">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="btn-3d btn-3d-green flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl py-3 font-display text-sm font-bold text-white disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>
      </div>
    </div>
  );
};
