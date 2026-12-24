import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BotDifficulty,
  ChatMessageDoc,
  GAME_CATALOG,
  GameCatalogItem,
  Gender,
  PlayerDoc,
  PlayerProfile,
  TransferDoc,
} from './types/game';
import {
  CLAIM_AMOUNT,
  createInitialProfile,
  getClaimRemainingMs,
  loadProfile,
  needsAvatarMigration,
  saveProfile,
  WELCOME_BONUS,
} from './lib/storage';
import {
  adjustPlayerCoinsAndStats,
  sendPlayerHeartbeat,
  subscribeToIncomingTransfers,
  subscribeToMyPlayer,
  subscribeToOutgoingTransfers,
  updatePlayerAvatarOnly,
  updatePlayerProfileInFirestore,
  upsertPlayerOnLogin,
} from './lib/playerService';
import {
  createRoom,
  joinRoomByCode,
  updateRoomSeatProfile,
} from './lib/roomService';
import { fillAndStartBotMatch } from './lib/botService';
import { soundEngine } from './lib/sound';
import { SpaceBackdrop } from './components/SpaceBackdrop';
import { WelcomeScreen } from './components/WelcomeScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { ProfilePage } from './components/ProfilePage';
import { PetSetupScreen } from './components/PetSetupScreen';
import { PetListPage } from './components/PetListPage';
import { PetPage } from './components/PetPage';
import { ProfileModal } from './components/ProfileModal';
import { TransferCoinModal } from './components/TransferCoinModal';
import { OwnerPanelModal } from './components/OwnerPanelModal';
import { AvatarMigrationModal } from './components/AvatarMigrationModal';
import { RoomSetupModal } from './components/RoomSetupModal';
import { RoomView } from './components/RoomView';
import { GlobalChatDrawer } from './components/GlobalChatDrawer';
import { CoinBurstOverlay } from './components/CoinIcon';
import { AppleEmoji } from './components/AppleEmoji';
import { PetDoc } from './types/pet';
import {
  getPetUrgency,
  subscribeToMyPets,
} from './lib/petService';
import { subscribeToGlobalChat } from './lib/globalChatService';

const HEARTBEAT_MS = 30_000;

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile | null>(() => loadProfile());
  const [activeTab, setActiveTab] = useState<'home' | 'pet' | 'profile'>('home');
  const [myPets, setMyPets] = useState<PetDoc[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [petViewMode, setPetViewMode] = useState<'list' | 'room' | 'setup'>('list');
  const [petSetupInitialMode, setPetSetupInitialMode] = useState<'adopt' | 'join'>('adopt');
  const [petTick, setPetTick] = useState(() => Date.now());
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [selectedGame, setSelectedGame] = useState<GameCatalogItem | null>(null);

  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showOwnerPanel, setShowOwnerPanel] = useState(false);
  const [showGlobalChat, setShowGlobalChat] = useState(false);
  const [globalMessages, setGlobalMessages] = useState<ChatMessageDoc[]>([]);
  const [globalUnread, setGlobalUnread] = useState(0);
  const [showAvatarMigration, setShowAvatarMigration] = useState(() =>
    needsAvatarMigration(loadProfile())
  );

  const [incomingTransfers, setIncomingTransfers] = useState<TransferDoc[]>([]);
  const [outgoingTransfers, setOutgoingTransfers] = useState<TransferDoc[]>([]);
  const [transferToast, setTransferToast] = useState<{
    amount: number;
    fromName: string;
  } | null>(null);
  const [coinBurstLabel, setCoinBurstLabel] = useState<string | null>(null);

  const seenTransferIdsRef = useRef<Set<string>>(new Set());
  const initialIncomingLoadedRef = useRef(false);
  const seenGlobalIdsRef = useRef<Set<string>>(new Set());
  const initialGlobalLoadedRef = useRef(false);
  const showGlobalChatRef = useRef(false);
  showGlobalChatRef.current = showGlobalChat;

  // Sync music engine preference after first user interaction
  useEffect(() => {
    if (!profile) return;
    soundEngine.setMusicEnabled(profile.musicEnabled);
  }, [profile?.musicEnabled]);

  // Global Firestore player sync (Firestore is the source of truth for coins & stats!)
  useEffect(() => {
    if (!profile?.id) return;
    const playerId = profile.id;

    void upsertPlayerOnLogin(profile).then((synced) => {
      if (!synced) return;
      setProfile((prev) => {
        if (!prev || prev.id !== playerId) return prev;
        const next: PlayerProfile = {
          ...prev,
          username: synced.username || prev.username,
          coins: synced.coins,
          highestCoins: synced.highestCoins,
          gamesPlayed: synced.gamesPlayed,
          gamesWon: synced.gamesWon,
          avatarId: prev.avatarId || synced.avatarId,
          avatarColor: synced.avatarColor || prev.avatarColor,
        };
        saveProfile(next);
        return next;
      });
    });

    const unsubPlayer = subscribeToMyPlayer(playerId, (docData: PlayerDoc) => {
      setProfile((prev) => {
        if (!prev || prev.id !== playerId) return prev;
        const next: PlayerProfile = {
          ...prev,
          name: docData.name || prev.name,
          username: docData.username || prev.username,
          gender: docData.gender || prev.gender,
          avatarId: prev.avatarId || docData.avatarId,
          avatarColor: docData.avatarColor || prev.avatarColor,
          coins: docData.coins,
          highestCoins: Math.max(docData.highestCoins ?? 0, docData.coins),
          gamesPlayed: docData.gamesPlayed ?? 0,
          gamesWon: docData.gamesWon ?? 0,
        };
        saveProfile(next);
        return next;
      });
    });

    // Heartbeat presence every 30s + offline signal on tab close/hide
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void sendPlayerHeartbeat(playerId, true);
      }
    }, HEARTBEAT_MS);

    const handleVisibility = () => {
      void sendPlayerHeartbeat(playerId, document.visibilityState === 'visible');
    };
    const handleUnload = () => {
      void sendPlayerHeartbeat(playerId, false);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      unsubPlayer();
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [profile?.id]);

  // Realtime incoming & outgoing coin transfers (works on Home, Profile, and Room!)
  useEffect(() => {
    if (!profile?.id) return;
    const playerId = profile.id;
    initialIncomingLoadedRef.current = false;
    seenTransferIdsRef.current = new Set();

    const unsubIn = subscribeToIncomingTransfers(playerId, (list) => {
      setIncomingTransfers(list);
      if (!initialIncomingLoadedRef.current) {
        list.forEach((tr) => seenTransferIdsRef.current.add(tr.id));
        initialIncomingLoadedRef.current = true;
        return;
      }

      const fresh = list.filter((tr) => !seenTransferIdsRef.current.has(tr.id));
      if (fresh.length > 0) {
        fresh.forEach((tr) => seenTransferIdsRef.current.add(tr.id));
        const newest = fresh[0];
        soundEngine.playCoin();
        setTransferToast({ amount: newest.amount, fromName: newest.fromName });
        setCoinBurstLabel(`+${newest.amount.toLocaleString('id-ID')} Coin`);
        window.setTimeout(() => {
          setTransferToast((curr) =>
            curr && curr.fromName === newest.fromName && curr.amount === newest.amount
              ? null
              : curr
          );
        }, 4200);
      }
    });

    const unsubOut = subscribeToOutgoingTransfers(playerId, (list) => {
      setOutgoingTransfers(list);
    });

    return () => {
      unsubIn();
      unsubOut();
    };
  }, [profile?.id]);

  // Realtime Global Chat listener (visible to all MABARVERSE players)
  useEffect(() => {
    if (!profile?.id) {
      setGlobalMessages([]);
      setGlobalUnread(0);
      return;
    }
    const myId = profile.id;
    initialGlobalLoadedRef.current = false;
    seenGlobalIdsRef.current = new Set();

    return subscribeToGlobalChat((list) => {
      setGlobalMessages(list);
      if (!initialGlobalLoadedRef.current) {
        list.forEach((m) => seenGlobalIdsRef.current.add(m.id));
        initialGlobalLoadedRef.current = true;
        return;
      }
      let freshCount = 0;
      list.forEach((m) => {
        if (!seenGlobalIdsRef.current.has(m.id)) {
          seenGlobalIdsRef.current.add(m.id);
          if (m.senderId !== myId) freshCount += 1;
        }
      });
      if (freshCount > 0 && !showGlobalChatRef.current) {
        setGlobalUnread((c) => Math.min(99, c + freshCount));
      }
    });
  }, [profile?.id]);

  // Realtime subscribe to ALL of player's pets (solo & co-parented)
  useEffect(() => {
    if (!profile?.id) {
      setMyPets([]);
      return;
    }
    return subscribeToMyPets(profile.id, (pets) => {
      setMyPets(pets);
      setSelectedPetId((curr) => (curr && pets.some((p) => p.id === curr) ? curr : null));
    });
  }, [profile?.id]);

  // Refresh attention badge count every 15s even while on Home / Profil
  useEffect(() => {
    const t = window.setInterval(() => setPetTick(Date.now()), 15_000);
    return () => window.clearInterval(t);
  }, []);

  const petAttentionCount = useMemo(
    () => myPets.filter((p) => getPetUrgency(p, petTick).needsAttention).length,
    [myPets, petTick]
  );

  const selectedPet = useMemo(
    () => myPets.find((p) => p.id === selectedPetId) ?? null,
    [myPets, selectedPetId]
  );

  const combinedTransfers = useMemo(() => {
    const map = new Map<string, TransferDoc>();
    [...incomingTransfers, ...outgoingTransfers].forEach((tr) => map.set(tr.id, tr));
    return Array.from(map.values()).sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
  }, [incomingTransfers, outgoingTransfers]);

  const handleWelcomeComplete = (params: {
    name: string;
    username?: string;
    gender: Gender;
    avatarId: string;
    avatarColor: string;
    isOwner: boolean;
  }) => {
    const newProfile = createInitialProfile(params);
    setProfile(newProfile);
    setShowAvatarMigration(false);
    setActiveTab('home');
    void upsertPlayerOnLogin(newProfile).then((synced) => {
      if (synced?.username) {
        setProfile((prev) => {
          if (!prev || prev.id !== newProfile.id) return prev;
          const updated: PlayerProfile = { ...prev, username: synced.username };
          saveProfile(updated);
          return updated;
        });
      }
    });
    if (params.isOwner) {
      setCoinBurstLabel('OWNER AKTIF · ∞ Coin');
    } else {
      setCoinBurstLabel(`+${WELCOME_BONUS.toLocaleString('id-ID')} Coin`);
    }
    if (newProfile.musicEnabled) {
      soundEngine.startMusic();
    }
  };

  const handleMigrationConfirm = (avatarId: string, avatarColor: string) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next: PlayerProfile = { ...prev, avatarId, avatarColor };
      saveProfile(next);
      void updatePlayerAvatarOnly(prev.id, avatarId, avatarColor);
      return next;
    });
    setShowAvatarMigration(false);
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
    username?: string;
    gender: Gender;
    avatarId: string;
    avatarColor: string;
  }) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next: PlayerProfile = {
        ...prev,
        name: updates.name,
        username: updates.username || prev.username,
        gender: updates.gender,
        avatarId: updates.avatarId,
        avatarColor: updates.avatarColor,
      };
      saveProfile(next);
      void updatePlayerProfileInFirestore(prev.id, updates);
      if (activeRoomId) {
        void updateRoomSeatProfile(activeRoomId, next);
      }
      return next;
    });
  };

  const handleSaveBorder = (nextAvatarId: string) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next: PlayerProfile = { ...prev, avatarId: nextAvatarId };
      saveProfile(next);
      void updatePlayerAvatarOnly(prev.id, nextAvatarId, prev.avatarColor);
      if (activeRoomId) {
        void updateRoomSeatProfile(activeRoomId, next);
      }
      return next;
    });
  };

  const handleClaimCoins = () => {
    if (!profile || profile.isOwner) return;
    if (getClaimRemainingMs(profile) > 0) return;
    const now = Date.now();
    setProfile((prev) => {
      if (!prev) return prev;
      const nextCoins = prev.coins + CLAIM_AMOUNT;
      const next: PlayerProfile = {
        ...prev,
        coins: nextCoins,
        highestCoins: Math.max(prev.highestCoins ?? 0, nextCoins),
        lastClaimAt: now,
      };
      saveProfile(next);
      return next;
    });
    void adjustPlayerCoinsAndStats({
      playerId: profile.id,
      deltaCoins: CLAIM_AMOUNT,
      isOwner: false,
    });
    soundEngine.playCoin();
    setCoinBurstLabel(`+${CLAIM_AMOUNT} Coin`);
  };

  const handleCoinChange = useCallback(
    (delta: number, label?: string) => {
      setProfile((prev) => {
        if (!prev) return prev;
        if (!prev.isOwner) {
          const nextCoins = Math.max(0, prev.coins + delta);
          const next: PlayerProfile = {
            ...prev,
            coins: nextCoins,
            highestCoins: Math.max(prev.highestCoins ?? 0, nextCoins),
          };
          saveProfile(next);
          void adjustPlayerCoinsAndStats({
            playerId: prev.id,
            deltaCoins: delta,
            isOwner: false,
          });
          return next;
        }
        return prev;
      });
      if (label) {
        soundEngine.playCoin();
        setCoinBurstLabel(label);
      }
    },
    []
  );

  const handleMatchResult = useCallback(
    (won: boolean, coinDelta: number, label?: string) => {
      setProfile((prev) => {
        if (!prev) return prev;
        const nextCoins = prev.isOwner ? prev.coins : Math.max(0, prev.coins + coinDelta);
        const next: PlayerProfile = {
          ...prev,
          coins: nextCoins,
          highestCoins: Math.max(prev.highestCoins ?? 0, nextCoins),
          gamesPlayed: (prev.gamesPlayed ?? 0) + 1,
          gamesWon: (prev.gamesWon ?? 0) + (won ? 1 : 0),
        };
        saveProfile(next);
        void adjustPlayerCoinsAndStats({
          playerId: prev.id,
          deltaCoins: prev.isOwner ? 0 : coinDelta,
          isOwner: prev.isOwner,
          incrementPlayed: true,
          incrementWon: won,
        });
        return next;
      });
      if (label) {
        soundEngine.playCoin();
        setCoinBurstLabel(label);
      }
    },
    []
  );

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

  const handlePlayWithBot = async (params: {
    totalPlayers: number;
    difficulty: BotDifficulty;
  }): Promise<string | null> => {
    if (!profile || !selectedGame) return 'Profil belum siap.';
    const res = await fillAndStartBotMatch({
      game: selectedGame.id,
      totalPlayers: params.totalPlayers,
      difficulty: params.difficulty,
      profile,
    });
    if (!res.ok) return res.error;
    setSelectedGame(null);
    setActiveRoomId(res.roomCode);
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
          onMatchResult={handleMatchResult}
          onToggleMusic={handleToggleMusic}
        />
      ) : activeTab === 'pet' ? (
        petViewMode === 'setup' || (myPets.length === 0 && petViewMode !== 'room') ? (
          <PetSetupScreen
            profile={profile}
            petAttentionCount={petAttentionCount}
            initialMode={petSetupInitialMode}
            onBackToList={myPets.length > 0 ? () => setPetViewMode('list') : undefined}
            onPetReady={(id) => {
              setSelectedPetId(id);
              setPetViewMode('room');
            }}
            onGoHome={() => setActiveTab('home')}
            onGoProfile={() => setActiveTab('profile')}
          />
        ) : petViewMode === 'room' && selectedPet ? (
          <PetPage
            pet={selectedPet}
            profile={profile}
            petAttentionCount={petAttentionCount}
            onCoinDelta={handleCoinChange}
            onBackToList={() => setPetViewMode('list')}
            onGoHome={() => setActiveTab('home')}
            onGoProfile={() => setActiveTab('profile')}
          />
        ) : (
          <PetListPage
            pets={myPets}
            profile={profile}
            attentionCount={petAttentionCount}
            onSelectPet={(id) => {
              setSelectedPetId(id);
              setPetViewMode('room');
            }}
            onAddNewPet={() => {
              setPetSetupInitialMode('adopt');
              setPetViewMode('setup');
            }}
            onJoinCode={() => {
              setPetSetupInitialMode('join');
              setPetViewMode('setup');
            }}
            onGoHome={() => setActiveTab('home')}
            onGoProfile={() => setActiveTab('profile')}
          />
        )
      ) : activeTab === 'profile' ? (
        <ProfilePage
          profile={profile}
          transfers={combinedTransfers}
          petAttentionCount={petAttentionCount}
          onGoHome={() => setActiveTab('home')}
          onGoPet={() => {
            setPetViewMode('list');
            setActiveTab('pet');
          }}
          onEditProfile={() => setShowEditProfileModal(true)}
          onSaveBorder={handleSaveBorder}
          onOpenTransfer={() => setShowTransferModal(true)}
          onOpenOwnerPanel={() => {
            if (profile.isOwner) setShowOwnerPanel(true);
          }}
          onClaimCoins={handleClaimCoins}
          onToggleMusic={handleToggleMusic}
        />
      ) : (
        <LobbyScreen
          profile={profile}
          petAttentionCount={petAttentionCount}
          globalChatUnread={globalUnread}
          onSelectGame={(game) => setSelectedGame(game)}
          onOpenPet={() => {
            setPetViewMode('list');
            setActiveTab('pet');
          }}
          onOpenProfile={() => setActiveTab('profile')}
          onOpenTransfer={() => setShowTransferModal(true)}
          onOpenGlobalChat={() => {
            setShowGlobalChat(true);
            setGlobalUnread(0);
          }}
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
          onPlayWithBot={handlePlayWithBot}
          onPlayLudoInstead={handlePlayLudoInstead}
        />
      )}

      {profile && showEditProfileModal && (
        <ProfileModal
          profile={profile}
          onClose={() => setShowEditProfileModal(false)}
          onSave={handleSaveProfile}
        />
      )}

      {profile && showTransferModal && (
        <TransferCoinModal
          profile={profile}
          onClose={() => setShowTransferModal(false)}
          onSuccess={(recipientName, amount) => {
            setCoinBurstLabel(`Terkirim ${amount.toLocaleString('id-ID')} ke ${recipientName}`);
          }}
        />
      )}

      {profile && profile.isOwner && showOwnerPanel && (
        <OwnerPanelModal onClose={() => setShowOwnerPanel(false)} />
      )}

      {profile && (
        <GlobalChatDrawer
          profile={profile}
          messages={globalMessages}
          isOpen={showGlobalChat}
          onClose={() => setShowGlobalChat(false)}
        />
      )}

      {profile && showAvatarMigration && !activeRoomId && (
        <AvatarMigrationModal profile={profile} onConfirm={handleMigrationConfirm} />
      )}

      {/* Realtime Incoming Transfer Notification Popup */}
      {transferToast && (
        <div className="pointer-events-none fixed inset-x-3 top-4 z-[85] mx-auto max-w-sm">
          <div className="animate-pop-in rounded-2xl border-2 border-yellow-300/80 bg-[#1a0b38]/95 px-4 py-3 text-center shadow-[0_0_30px_rgba(251,191,36,0.65)] backdrop-blur-md">
            <p className="font-display text-sm font-bold text-yellow-200 sm:text-base">
              <AppleEmoji emoji="🎉" size={18} className="mr-1.5" />
              Kamu dapat{' '}
              <span className="text-emerald-300 tabular-nums">
                {transferToast.amount.toLocaleString('id-ID')}
              </span>{' '}
              coin dari <span className="text-white">{transferToast.fromName}</span>!
            </p>
          </div>
        </div>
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
