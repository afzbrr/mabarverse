import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ClipboardList,
  Copy,
  Droplets,
  Gamepad2,
  Hand,
  Heart,
  Moon,
  Settings,
  Share2,
  ShoppingBag,
  Smile,
  Sun,
  Utensils,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { PlayerProfile } from '../types/game';
import {
  PET_BATH_COOLDOWN_MS,
  PET_ELUS_COOLDOWN_MS,
  PET_FOODS,
  PET_XP_PER_LEVEL,
  PetActionKind,
  PetDoc,
  PetFoodId,
  PetLogDoc,
} from '../types/pet';
import {
  completeBathPet,
  completePlayPet,
  computeLivePetStats,
  feedPet,
  formatParentsLabel,
  petElusCat,
  renamePet,
  subscribeToPetLogs,
  toggleSleepPet,
} from '../lib/petService';
import { formatRelativeTime } from '../lib/playerService';
import { catSoundEngine } from '../lib/catSound';
import { soundEngine } from '../lib/sound';
import { PetRoomScene } from './PetRoomScene';
import { PetBathOverlay } from './PetBathOverlay';
import { PetPlayModal } from './PetPlayModal';
import { PetShopModal } from './PetShopModal';
import { AppleEmoji } from './AppleEmoji';
import { BottomDock } from './BottomDock';
import { SpinningCoin } from './CoinIcon';
import { PlayerAvatar } from './PlayerAvatar';

interface PetPageProps {
  pet: PetDoc;
  profile: PlayerProfile;
  petAttentionCount: number;
  onCoinDelta: (delta: number, label?: string) => void;
  onBackToList: () => void;
  onGoHome: () => void;
  onGoProfile: () => void;
}

export const PetPage: React.FC<PetPageProps> = ({
  pet,
  profile,
  petAttentionCount,
  onCoinDelta,
  onBackToList,
  onGoHome,
  onGoProfile,
}) => {
  const [soundOn, setSoundOn] = useState(catSoundEngine.isEnabled());
  const [logs, setLogs] = useState<PetLogDoc[]>([]);
  const [localAction, setLocalAction] = useState<PetActionKind>('idle');
  const [eatingFoodEmoji, setEatingFoodEmoji] = useState<string | null>(null);
  const [foodBowlLevel, setFoodBowlLevel] = useState<number>(65);
  const [hearts, setHearts] = useState<Array<{ id: number; x: number }>>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(Date.now());

  const [showFoodTray, setShowFoodTray] = useState(false);
  const [showBath, setShowBath] = useState(false);
  const [showPlay, setShowPlay] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [renameValue, setRenameValue] = useState(pet.name);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const prevSeqRef = useRef(pet.lastAction?.seq ?? 0);
  const heartIdRef = useRef(1);

  // Sync bowl default look based on hunger when idle
  useEffect(() => {
    if (localAction === 'eat') return;
    setFoodBowlLevel(pet.hunger < 35 ? 18 : 60);
  }, [pet.hunger, localAction]);

  // Tick every 5s so live stats decay/sleep recovery updates visually
  useEffect(() => {
    const t = window.setInterval(() => setNowTick(Date.now()), 5000);
    return () => window.clearInterval(t);
  }, []);

  // Subscribe to care logs realtime
  useEffect(() => {
    return subscribeToPetLogs(pet.id, setLogs);
  }, [pet.id]);

  // Autonomous rich living poses (sit, stretch, roll, lick, scratch, yawn, stalk->pounce!) while awake
  useEffect(() => {
    if (pet.isSleeping || showBath || showPlay) return;
    const t = window.setInterval(() => {
      if (localAction !== 'idle') return;
      const pool: PetActionKind[] = ['sit', 'lick', 'yawn', 'roll', 'stretch', 'scratch', 'stalk'];
      const picked = pool[Math.floor(Math.random() * pool.length)];
      setLocalAction(picked);
      if (picked === 'stalk') {
        window.setTimeout(() => {
          setLocalAction('play');
          catSoundEngine.playPounce();
          window.setTimeout(() => setLocalAction('idle'), 780);
        }, 1650);
      } else {
        if (Math.random() < 0.25) catSoundEngine.playAmbientMeow();
        window.setTimeout(() => setLocalAction('idle'), 2600);
      }
    }, 8500);
    return () => window.clearInterval(t);
  }, [pet.isSleeping, localAction, showBath, showPlay]);

  // Soft sleep breathing sound every ~5s when asleep
  useEffect(() => {
    if (!pet.isSleeping) return;
    const t = window.setInterval(() => {
      if (catSoundEngine.isEnabled()) catSoundEngine.playSleepBreath();
    }, 5200);
    return () => window.clearInterval(t);
  }, [pet.isSleeping]);

  // Trigger live animation when co-parent performs an action
  useEffect(() => {
    const seq = pet.lastAction?.seq ?? 0;
    if (seq > prevSeqRef.current) {
      prevSeqRef.current = seq;
      const act = pet.lastAction;
      if (act && act.actorId !== profile.id) {
        showNotice(`${act.actorName} baru aja merawat ${pet.name}!`);
        if (act.kind === 'eat') {
          const f = PET_FOODS.find((x) => x.id === act.detail);
          playEatSequence(f?.emoji ?? '🐟');
        } else if (act.kind === 'pet') {
          spawnHearts();
          setLocalAction('pet');
          catSoundEngine.playPurr();
          window.setTimeout(() => setLocalAction('idle'), 1600);
        } else if (act.kind === 'bath') {
          setLocalAction('bath');
          catSoundEngine.playSplash();
          window.setTimeout(() => setLocalAction('idle'), 1600);
        } else if (act.kind === 'play') {
          setLocalAction('play');
          catSoundEngine.playTrill();
          window.setTimeout(() => setLocalAction('idle'), 1400);
        }
      }
    }
  }, [pet.lastAction, pet.name, profile.id]);

  const liveStats = useMemo(() => computeLivePetStats(pet, nowTick), [pet, nowTick]);

  const mood: 'happy' | 'normal' | 'sad' | 'sleepy' = pet.isSleeping
    ? 'sleepy'
    : liveStats.hunger < 30 || liveStats.cleanliness < 30 || liveStats.happiness < 30
      ? 'sad'
      : liveStats.energy < 25
        ? 'sleepy'
        : liveStats.happiness >= 70 && liveStats.hunger >= 55
          ? 'happy'
          : 'normal';

  const displayAction: PetActionKind = pet.isSleeping ? 'sleep' : localAction;

  const bathCooldownLeft = Math.max(0, PET_BATH_COOLDOWN_MS - (nowTick - (pet.lastBathAt || 0)));
  const elusCooldownLeft = Math.max(0, PET_ELUS_COOLDOWN_MS - (nowTick - (pet.lastPetAt || 0)));

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2800);
  };

  const spawnHearts = () => {
    const newItems = Array.from({ length: 5 }, (_, i) => ({
      id: heartIdRef.current++,
      x: 30 + i * 10 + Math.random() * 5,
    }));
    setHearts((prev) => [...prev.slice(-10), ...newItems]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !newItems.some((n) => n.id === h.id)));
    }, 1500);
  };

  // Multi-step eating sequence: fill bowl -> cat walks & eats -> food shrinks -> licks lips!
  const playEatSequence = (emoji: string) => {
    setEatingFoodEmoji(emoji);
    setFoodBowlLevel(100);
    setLocalAction('eat');
    catSoundEngine.playEat();
    window.setTimeout(() => setFoodBowlLevel(68), 650);
    window.setTimeout(() => setFoodBowlLevel(34), 1250);
    window.setTimeout(() => {
      setFoodBowlLevel(8);
      setEatingFoodEmoji(null);
      setLocalAction('lick');
    }, 1850);
    window.setTimeout(() => {
      setLocalAction('idle');
    }, 2800);
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    catSoundEngine.setEnabled(next);
    if (next) catSoundEngine.playMeow('mew', true);
  };

  const handleFeed = async (foodId: PetFoodId) => {
    soundEngine.unlock();
    const food = PET_FOODS.find((f) => f.id === foodId);
    if (!food) return;
    if (pet.isSleeping) {
      soundEngine.playError();
      showNotice(`${pet.name} lagi tidur! Bangunkan dulu.`);
      return;
    }

    const stock = pet.foodInventory?.[foodId] ?? 0;
    if (stock === 0 && !profile.isOwner && profile.coins < food.price) {
      soundEngine.playError();
      showNotice(`Coin kurang untuk beli ${food.name}!`);
      return;
    }

    setShowFoodTray(false);
    playEatSequence(food.emoji);

    const res = await feedPet({ petId: pet.id, foodId, profile });
    if (!res.ok) {
      setLocalAction('idle');
      setEatingFoodEmoji(null);
      showNotice(res.error);
      return;
    }
    if (res.cost > 0) onCoinDelta(-res.cost);
    if (res.leveledUp && res.rewardCoins > 0) {
      onCoinDelta(res.rewardCoins, `Naik Level! +${res.rewardCoins} Coin`);
    }
  };

  const handleElus = async () => {
    soundEngine.unlock();
    if (elusCooldownLeft > 0) {
      showNotice(`Tunggu ${Math.ceil(elusCooldownLeft / 1000)} detik lagi ya~`);
      return;
    }
    catSoundEngine.playPurr();
    spawnHearts();
    setLocalAction(pet.isSleeping ? 'sleep' : 'pet');

    const res = await petElusCat({ petId: pet.id, profile });
    if (!res.ok) {
      showNotice(res.error);
    } else if (res.leveledUp && res.rewardCoins > 0) {
      onCoinDelta(res.rewardCoins, `Naik Level! +${res.rewardCoins} Coin`);
    }
    window.setTimeout(() => setLocalAction('idle'), 1600);
  };

  const handleCopyInvite = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(pet.inviteCode);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      showNotice(`Kode undangan pet: ${pet.inviteCode}`);
    }
  };

  const handleShareInvite = async () => {
    soundEngine.playClick();
    const text = `Yuk rawat kucing ${pet.name} bareng aku di MABARVERSE! Kode undangan: ${pet.inviteCode}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `Rawat ${pet.name}`, text });
        return;
      } catch {
        // fallback copy
      }
    }
    await handleCopyInvite();
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await renamePet({ petId: pet.id, profile, newName: renameValue });
    if (!res.ok) {
      soundEngine.playError();
      showNotice(res.error || 'Gagal ganti nama.');
      return;
    }
    soundEngine.playClick();
    setShowSettings(false);
    showNotice(`Nama pet diganti jadi ${renameValue.trim()}!`);
  };

  const careCounts = useMemo(() => {
    const map: Record<string, { name: string; count: number }> = {};
    logs.forEach((l) => {
      if (['feed', 'bath', 'play', 'pet', 'sleep', 'wake'].includes(l.action)) {
        if (!map[l.actorId]) map[l.actorId] = { name: l.actorName, count: 0 };
        map[l.actorId].count += 1;
      }
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [logs]);

  const xpPct = Math.min(100, Math.round((pet.xp / PET_XP_PER_LEVEL) * 100));

  return (
    <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col px-2.5 pb-[78px] pt-2 sm:px-4 sm:pt-3">
      {/* FULL IMMERSIVE 3D CAT ROOM with floating transparent glass HUD */}
      <PetRoomScene
        pet={pet}
        liveStats={liveStats}
        mood={mood}
        displayAction={displayAction}
        eatingFoodEmoji={eatingFoodEmoji}
        foodBowlLevel={foodBowlLevel}
        toastText={toast}
        hearts={hearts}
        onTapCat={() => void handleElus()}
        onStartledCat={() => {
          soundEngine.unlock();
          catSoundEngine.playStartled();
          setLocalAction('startled');
          window.setTimeout(() => setLocalAction('idle'), 950);
        }}
        onPetHoldStart={() => {
          soundEngine.unlock();
          catSoundEngine.startPurr();
          spawnHearts();
          setLocalAction(pet.isSleeping ? 'sleep' : 'pet');
        }}
        onPetHoldEnd={() => {
          catSoundEngine.stopPurr();
          if (!pet.isSleeping) setLocalAction('idle');
        }}
      >
        {/* TOP OVERLAY ROW: Back "Petku" + Compact Pet Identity + Utility Icon Buttons */}
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            {/* Left: Clear "← Petku" back button + subtle pet title */}
            <div className="flex min-w-0 flex-col items-start gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onBackToList();
                }}
                aria-label="Kembali ke daftar Petku"
                className="btn-3d btn-3d-dark inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2.5 py-1.5 font-display text-xs font-bold text-white shadow-lg"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Petku</span>
              </button>

              <div className="rounded-xl border border-white/25 bg-[#12072b]/65 px-2.5 py-1 backdrop-blur-md">
                <div className="flex items-center gap-1.5">
                  <h1 className="max-w-[130px] truncate font-display text-sm font-bold text-white sm:text-base">
                    {pet.name}
                  </h1>
                  <span className="font-display text-[10px] font-bold text-amber-300 tabular-nums">
                    Lv.{pet.level}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-pink-300 tabular-nums">
                    <Heart className="h-2.5 w-2.5 fill-pink-400 text-pink-400" />
                    {pet.affection}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <div className="flex -space-x-1">
                    {Object.values(pet.parents ?? {}).map((par) => (
                      <PlayerAvatar
                        key={par.id}
                        gender={par.gender}
                        avatarId={par.id === profile.id ? profile.avatarId : par.avatarId}
                        color={par.id === profile.id ? profile.avatarColor : par.avatarColor}
                        isOwner={par.isOwner}
                        size={16}
                      />
                    ))}
                  </div>
                  <p className="truncate text-[9px] font-medium text-purple-200/85">
                    {formatParentsLabel(pet)}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Compact Utility Buttons (Sound, Care Log, Shop, Settings) */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleSound}
                aria-label={soundOn ? 'Matikan suara kucing' : 'Nyalakan suara kucing'}
                className="btn-3d btn-3d-dark flex h-9 w-9 items-center justify-center rounded-xl text-purple-100"
              >
                {soundOn ? <Volume2 className="h-4 w-4 text-emerald-300" /> : <VolumeX className="h-4 w-4 text-purple-300/70" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowLogs(true);
                }}
                aria-label="Catatan Perawatan"
                title="Catatan Perawatan"
                className="btn-3d btn-3d-dark flex h-9 w-9 items-center justify-center rounded-xl text-cyan-200"
              >
                <ClipboardList className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowShop(true);
                }}
                aria-label="Buka Toko Pet"
                className="btn-3d btn-3d-gold flex h-9 w-9 items-center justify-center rounded-xl"
              >
                <ShoppingBag className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setRenameValue(pet.name);
                  setShowSettings(true);
                }}
                aria-label="Pengaturan Pet"
                className="btn-3d btn-3d-dark flex h-9 w-9 items-center justify-center rounded-xl text-purple-100"
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* COMPACT FLOATING GLASS STATUS BARS (never blocks the room!) */}
          <div className="mx-auto flex w-full items-center gap-2 rounded-2xl border border-white/20 bg-[#12072b]/58 px-2.5 py-1.5 backdrop-blur-md">
            {[
              { label: 'Kenyang', value: liveStats.hunger, icon: Utensils, bar: 'from-orange-400 to-amber-500' },
              { label: 'Senang', value: liveStats.happiness, icon: Smile, bar: 'from-pink-400 to-rose-500' },
              { label: 'Bersih', value: liveStats.cleanliness, icon: Droplets, bar: 'from-cyan-400 to-sky-500' },
              { label: 'Energi', value: liveStats.energy, icon: Zap, bar: 'from-emerald-400 to-green-500' },
            ].map((s) => {
              const Icon = s.icon;
              const low = s.value < 30;
              return (
                <div key={s.label} className="min-w-0 flex-1">
                  <div className="mb-0.5 flex items-center justify-between text-[9px] font-bold">
                    <span className={`inline-flex items-center gap-0.5 truncate ${low ? 'text-rose-300' : 'text-purple-100'}`}>
                      <Icon className="h-2.5 w-2.5 shrink-0" />
                      <span className="hidden sm:inline">{s.label}</span>
                    </span>
                    <span className={`tabular-nums ${low ? 'text-rose-300' : 'text-white'}`}>
                      {Math.round(s.value)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/50">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${
                        low ? 'from-rose-500 to-red-600' : s.bar
                      }`}
                      style={{ width: `${Math.round(s.value)}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {/* Micro XP bar */}
            <div className="hidden w-12 shrink-0 flex-col items-end sm:flex">
              <span className="text-[8px] font-bold text-yellow-200 tabular-nums">
                XP {pet.xp}
              </span>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-black/50">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-yellow-300 to-amber-500"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Slim Invite Code strip when waiting for co-parent */}
          {pet.careMode !== 'solo' && pet.parentIds.length < 2 && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-cyan-300/40 bg-[#0d1838]/75 px-2.5 py-1.5 backdrop-blur-md">
              <p className="text-[10px] font-bold text-cyan-200">
                Kode {pet.careMode === 'partner' ? 'Pasangan' : 'Teman'}:{' '}
                <span className="ml-1 font-display text-xs tracking-[0.16em] text-white">
                  {pet.inviteCode}
                </span>
              </p>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => void handleCopyInvite()}
                  className="flex h-6 items-center gap-1 rounded-lg bg-white/15 px-2 text-[10px] font-bold text-white"
                >
                  {copiedInvite ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
                  {copiedInvite ? 'Disalin' : 'Salin'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleShareInvite()}
                  className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-500/80 text-white"
                  aria-label="Bagikan kode"
                >
                  <Share2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom hint inside room */}
        <div className="pointer-events-none flex items-end justify-end">
          {!pet.isSleeping && (
            <span className="rounded-lg bg-black/35 px-2 py-0.5 text-[9px] font-semibold text-amber-100/85 backdrop-blur-sm">
              Tap {pet.name} untuk elus · Geser layar untuk 3D
            </span>
          )}
        </div>
      </PetRoomScene>

      {/* Food Picker Tray */}
      {showFoodTray && (
        <div className="glass-3d animate-pop-in mt-2 grid grid-cols-4 gap-1.5 rounded-2xl p-2">
          {PET_FOODS.map((f) => {
            const stock = pet.foodInventory?.[f.id] ?? 0;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => void handleFeed(f.id)}
                className="btn-3d btn-3d-dark flex flex-col items-center rounded-xl px-1 py-1.5 text-center"
              >
                <AppleEmoji emoji={f.emoji} size={24} />
                <span className="mt-0.5 font-display text-[11px] font-bold text-white">
                  {f.name}
                </span>
                <span className="text-[10px] font-bold text-yellow-200">
                  {stock > 0 ? `Stok ${stock}` : profile.isOwner ? 'GRATIS' : `${f.price}`}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 5 ROUND 3D FLOATING ACTION BUTTONS */}
      <section className="mt-2.5 flex items-center justify-around px-1">
        {[
          {
            id: 'eat',
            label: 'Makan',
            icon: Utensils,
            cls: 'btn-3d-primary text-white',
            onClick: () => {
              soundEngine.playClick();
              if (pet.isSleeping) {
                showNotice(`${pet.name} lagi tidur! Bangunkan dulu.`);
                return;
              }
              setShowFoodTray((v) => !v);
            },
          },
          {
            id: 'bath',
            label: bathCooldownLeft > 0 ? `${Math.ceil(bathCooldownLeft / 1000)}d` : 'Mandi',
            icon: Droplets,
            cls: bathCooldownLeft > 0 ? 'btn-3d-dark opacity-70 text-cyan-200' : 'btn-3d-cyan text-white',
            onClick: () => {
              soundEngine.unlock();
              if (pet.isSleeping) {
                showNotice(`${pet.name} lagi tidur! Bangunkan dulu.`);
                return;
              }
              if (bathCooldownLeft > 0) {
                showNotice(`Wangi! Mandi lagi ${Math.ceil(bathCooldownLeft / 1000)} dtk.`);
                return;
              }
              setShowBath(true);
            },
          },
          {
            id: 'play',
            label: 'Main',
            icon: Gamepad2,
            cls: 'btn-3d-green text-white',
            onClick: () => {
              soundEngine.unlock();
              if (pet.isSleeping) {
                showNotice(`${pet.name} lagi tidur! Bangunkan dulu.`);
                return;
              }
              if (liveStats.energy < 10) {
                showNotice(`${pet.name} capek! Tidurin dulu biar segar.`);
                return;
              }
              setShowPlay(true);
            },
          },
          {
            id: 'sleep',
            label: pet.isSleeping ? 'Bangun' : 'Tidur',
            icon: pet.isSleeping ? Sun : Moon,
            cls: 'btn-3d-dark text-amber-200',
            onClick: () => {
              soundEngine.unlock();
              soundEngine.playClick();
              void toggleSleepPet({ petId: pet.id, profile, sleep: !pet.isSleeping });
              setShowFoodTray(false);
            },
          },
          {
            id: 'pet',
            label: elusCooldownLeft > 0 ? `${Math.ceil(elusCooldownLeft / 1000)}d` : 'Elus',
            icon: Hand,
            cls: elusCooldownLeft > 0 ? 'btn-3d-dark text-purple-300 opacity-70' : 'btn-3d-gold',
            onClick: () => void handleElus(),
          },
        ].map((btn) => {
          const Icon = btn.icon;
          return (
            <div key={btn.id} className="flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={btn.onClick}
                aria-label={btn.label}
                className={`btn-3d flex h-13 w-13 items-center justify-center rounded-full sm:h-14 sm:w-14 ${btn.cls}`}
              >
                <Icon className="h-6 w-6" />
              </button>
              <span className="font-display text-[10px] font-bold text-purple-100">
                {btn.label}
              </span>
            </div>
          );
        })}
      </section>

      {/* Care Logs Drawer / Modal (triggered by small ClipboardList button) */}
      {showLogs && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md">
          <div className="glass-3d animate-pop-in relative flex max-h-[82dvh] w-full max-w-sm flex-col rounded-3xl p-5">
            <button
              type="button"
              onClick={() => setShowLogs(false)}
              aria-label="Tutup catatan perawatan"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-purple-200"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-display text-lg font-bold text-white">Catatan Perawatan</h2>
            <p className="mt-0.5 text-xs text-purple-200/80">{formatParentsLabel(pet)}</p>

            {careCounts.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {careCounts.map((c) => (
                  <span
                    key={c.name}
                    className="rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-bold text-pink-200 tabular-nums"
                  >
                    {c.name}: {c.count}×
                  </span>
                ))}
              </div>
            )}

            <div className="thin-scroll mt-3 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
              {logs.length === 0 ? (
                <p className="py-8 text-center text-xs text-purple-200/70">
                  Belum ada catatan perawatan. Yuk mulai rawat {pet.name}!
                </p>
              ) : (
                logs.slice(0, 30).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs"
                  >
                    <span className="min-w-0 truncate text-purple-100">{log.message}</span>
                    <span className="shrink-0 text-[10px] font-semibold text-purple-300/75 tabular-nums">
                      {formatRelativeTime(log.createdAtMs)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bath Overlay */}
      {showBath && (
        <PetBathOverlay
          petName={pet.name}
          breed={pet.breed}
          accessory={pet.equippedAccessory}
          onCancel={() => setShowBath(false)}
          onComplete={() => {
            setShowBath(false);
            setLocalAction('bath');
            window.setTimeout(() => setLocalAction('idle'), 1600);
            void completeBathPet({ petId: pet.id, profile }).then((res) => {
              if (res.ok && res.leveledUp && res.rewardCoins > 0) {
                onCoinDelta(res.rewardCoins, `Naik Level! +${res.rewardCoins} Coin`);
              }
            });
          }}
        />
      )}

      {/* Play Mini-Games */}
      {showPlay && (
        <PetPlayModal
          petName={pet.name}
          breed={pet.breed}
          accessory={pet.equippedAccessory}
          onClose={() => setShowPlay(false)}
          onFinish={({ gameLabel, coinsEarned, happinessGain, energyCost }) => {
            onCoinDelta(coinsEarned, `+${coinsEarned} Coin`);
            void completePlayPet({
              petId: pet.id,
              profile,
              gameLabel,
              happinessGain,
              energyCost,
            }).then((res) => {
              if (res.ok && res.leveledUp && res.rewardCoins > 0) {
                onCoinDelta(res.rewardCoins, `Naik Level! +${res.rewardCoins} Coin`);
              }
            });
          }}
        />
      )}

      {/* Shop Modal */}
      {showShop && (
        <PetShopModal
          pet={pet}
          profile={profile}
          onCoinSpend={(cost, label) => {
            if (cost > 0) onCoinDelta(-cost);
            showNotice(label);
          }}
          onClose={() => setShowShop(false)}
        />
      )}

      {/* Pet Settings Modal */}
      {showSettings && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md">
          <div className="glass-3d animate-pop-in relative w-full max-w-sm rounded-3xl p-5">
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              aria-label="Tutup pengaturan"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-display text-lg font-bold text-white">Pengaturan Pet</h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-purple-200/80">
              <span>{formatParentsLabel(pet)}</span>
              <span>·</span>
              <SpinningCoin size={13} />
              <span className="tabular-nums text-yellow-200">
                {profile.isOwner ? '∞' : profile.coins.toLocaleString('id-ID')}
              </span>
            </p>

            <form onSubmit={handleRenameSubmit} className="mt-4 space-y-3">
              <label className="block">
                <span className="mb-1 flex justify-between text-xs font-bold text-purple-200">
                  <span>Nama Kucing</span>
                  <span>{renameValue.length}/15</span>
                </span>
                <input
                  type="text"
                  maxLength={15}
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  className="w-full rounded-2xl border border-purple-400/35 bg-[#0e0624]/85 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-pink-400"
                />
              </label>

              <button
                type="submit"
                className="btn-3d btn-3d-green min-h-[46px] w-full rounded-2xl py-2.5 font-display text-sm font-bold text-white"
              >
                Simpan Nama
              </button>
            </form>

            {pet.careMode !== 'solo' && (
              <div className="mt-4 rounded-2xl border border-cyan-300/30 bg-black/25 p-3 text-center">
                <p className="text-[11px] font-bold text-cyan-200">Kode Undangan Pet</p>
                <p className="mt-0.5 font-display text-xl font-bold tracking-[0.22em] text-white">
                  {pet.inviteCode}
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopyInvite()}
                  className="btn-3d btn-3d-cyan mt-2 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-white"
                >
                  {copiedInvite ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedInvite ? 'Tersalin!' : 'Salin Kode'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <BottomDock
        active="pet"
        petNeedsAttention={petAttentionCount > 0}
        petAttentionCount={petAttentionCount}
        onGoHome={onGoHome}
        onGoPet={onBackToList}
        onGoProfile={onGoProfile}
      />
    </div>
  );
};
