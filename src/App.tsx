import { useCallback, useEffect, useState } from 'react';
import {
  GAME_CATALOG,
  GameCatalogItem,
  Gender,
  PlayerProfile,
} from './types/game';
import {
  CLAIM_AMOUNT,
  createInitialProfile,
  getClaimRemainingMs,
  loadProfile,
  saveProfile,
  WELCOME_BONUS,
} from './lib/storage';
import {
  createRoom,
  joinRoomByCode,
  updateRoomSeatProfile,
} from './lib/roomService';
import { soundEngine } from './lib/sound';
import { SpaceBackdrop } from './components/SpaceBackdrop';
import { WelcomeScreen } from './components/WelcomeScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { ProfileModal } from './components/ProfileModal';
import { RoomSetupModal } from './components/RoomSetupModal';
import { RoomView } from './components/RoomView';
import { CoinBurstOverlay } from './components/CoinIcon';

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile | null>(() => loadProfile());
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [selectedGame, setSelectedGame] = useState<GameCatalogItem | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [coinBurstLabel, setCoinBurstLabel] = useState<string | null>(null);

  // Sync music engine preference after first user interaction
  useEffect(() => {
    if (!profile) return;
    soundEngine.setMusicEnabled(profile.musicEnabled);
  }, [profile?.musicEnabled]);

  const handleWelcomeComplete = (params: {
    name: string;
    gender: Gender;
    avatarColor: string;
    isOwner: boolean;
  }) => {
    const newProfile = createInitialProfile(params);
    setProfile(newProfile);
    if (params.isOwner) {
      setCoinBurstLabel('OWNER AKTIF · ∞ Coin');
    } else {
      setCoinBurstLabel(`+${WELCOME_BONUS.toLocaleString('id-ID')} Coin`);
    }
    if (newProfile.musicEnabled) {
      soundEngine.startMusic();
    }
  };

  const handleToggleMusic = useCallback(() => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next = { ...prev, musicEnabled: !prev.musicEnabled };
      saveProfile(next);
      soundEngine.setMusicEnabled(next.musicEnabled);
      return next;
    });
  }, []);

  const handleSaveProfile = (updates: {
    name: string;
    gender: Gender;
    avatarColor: string;
  }) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next: PlayerProfile = {
        ...prev,
        name: updates.name,
        gender: updates.gender,
        avatarColor: updates.avatarColor,
      };
      saveProfile(next);
      if (activeRoomId) {
        void updateRoomSeatProfile(activeRoomId, next);
      }
      return next;
    });
  };

  const handleClaimCoins = () => {
    setProfile((prev) => {
      if (!prev || prev.isOwner) return prev;
      if (getClaimRemainingMs(prev) > 0) return prev;
      const next: PlayerProfile = {
        ...prev,
        coins: prev.coins + CLAIM_AMOUNT,
        lastClaimAt: Date.now(),
      };
      saveProfile(next);
      soundEngine.playCoin();
      setCoinBurstLabel(`+${CLAIM_AMOUNT} Coin`);
      return next;
    });
  };

  const handleCoinChange = useCallback((delta: number, label?: string) => {
    setProfile((prev) => {
      if (!prev || prev.isOwner) return prev;
      const next: PlayerProfile = {
        ...prev,
        coins: Math.max(0, prev.coins + delta),
      };
      saveProfile(next);
      return next;
    });
    if (label) {
      soundEngine.playCoin();
      setCoinBurstLabel(label);
    }
  }, []);

  const handleCreateRoom = async (params: {
    maxPlayers: number;
    bet: number;
  }): Promise<string | null> => {
    if (!profile || !selectedGame) return 'Profil belum siap.';
    const res = await createRoom({
      game: selectedGame.id,
      maxPlayers: params.maxPlayers,
      bet: params.bet,
      profile,
    });
    if (!res.ok) return res.error;
    setSelectedGame(null);
    setActiveRoomId(res.roomCode);
    return null;
  };

  const handleJoinRoom = async (code: string): Promise<string | null> => {
    if (!profile || !selectedGame) return 'Profil belum siap.';
    const res = await joinRoomByCode({
      rawCode: code,
      expectedGame: selectedGame.id,
      profile,
    });
    if (!res.ok) return res.error;
    setSelectedGame(null);
    setActiveRoomId(res.room.id);
    return null;
  };

  const handlePlayLudoInstead = () => {
    const ludo = GAME_CATALOG.find((g) => g.id === 'ludo');
    if (ludo) setSelectedGame(ludo);
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
      <SpaceBackdrop />

      {!profile ? (
        <WelcomeScreen onComplete={handleWelcomeComplete} />
      ) : activeRoomId ? (
        <RoomView
          roomId={activeRoomId}
          profile={profile}
          onExit={() => setActiveRoomId(null)}
          onCoinChange={handleCoinChange}
          onToggleMusic={handleToggleMusic}
        />
      ) : (
        <LobbyScreen
          profile={profile}
          onSelectGame={(game) => setSelectedGame(game)}
          onOpenProfile={() => setShowProfileModal(true)}
          onClaimCoins={handleClaimCoins}
          onToggleMusic={handleToggleMusic}
        />
      )}

      {profile && selectedGame && !activeRoomId && (
        <RoomSetupModal
          game={selectedGame}
          profile={profile}
          onClose={() => setSelectedGame(null)}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onPlayLudoInstead={handlePlayLudoInstead}
        />
      )}

      {profile && showProfileModal && (
        <ProfileModal
          profile={profile}
          onClose={() => setShowProfileModal(false)}
          onSave={handleSaveProfile}
          onClaimCoins={handleClaimCoins}
        />
      )}

      {coinBurstLabel && (
        <CoinBurstOverlay
          label={coinBurstLabel}
          onDone={() => setCoinBurstLabel(null)}
        />
      )}
    </div>
  );
}
