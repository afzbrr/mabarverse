import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { PlayerProfile } from '../types/game';
import { getDefaultAvatarId } from '../lib/avatarCatalog';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';
import { AvatarPicker } from './AvatarPicker';

interface AvatarMigrationModalProps {
  profile: PlayerProfile;
  onConfirm: (avatarId: string, avatarColor: string) => void;
}

export const AvatarMigrationModal: React.FC<AvatarMigrationModalProps> = ({
  profile,
  onConfirm,
}) => {
  const [avatarId, setAvatarId] = useState<string>(getDefaultAvatarId(profile.gender));
  const [avatarColor, setAvatarColor] = useState<string>(profile.avatarColor);

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-3 py-6 backdrop-blur-md">
      <div className="glass-3d animate-pop-in thin-scroll relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col items-center text-center">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-pink-400/40 bg-pink-500/20 px-3 py-1 text-[11px] font-bold text-pink-200">
            <Sparkles className="h-3.5 w-3.5" />
            Avatar 3D Baru!
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            Halo lagi, {profile.name}!
          </h2>
          <p className="mt-1 text-xs text-purple-200/85">
            Pilih karakter barumu yuk — nama & saldo coin kamu tetap aman!
          </p>

          <div className="mt-4">
            <PlayerAvatar
              gender={profile.gender}
              avatarId={avatarId}
              color={avatarColor}
              isOwner={profile.isOwner}
              size={90}
            />
          </div>
        </div>

        <div className="mt-5">
          <AvatarPicker
            gender={profile.gender}
            selectedAvatarId={avatarId}
            selectedColor={avatarColor}
            isOwner={profile.isOwner}
            onSelectAvatar={setAvatarId}
            onSelectColor={setAvatarColor}
            compact
          />
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playCoin();
            onConfirm(avatarId, avatarColor);
          }}
          className="btn-3d btn-3d-primary mt-5 min-h-[50px] w-full rounded-2xl py-3 font-display text-base font-bold text-white"
        >
          Pakai Avatar Ini!
        </button>
      </div>
    </div>
  );
};
