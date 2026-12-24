import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  Crown,
  Home,
  Music,
  Play,
  Share2,
  UserMinus,
  VolumeX,
} from 'lucide-react';
import { ChatMessageDoc, PlayerProfile, RoomDoc } from '../types/game';
import {
  kickPlayer,
  leaveRoom,
  moveLudoPawn,
  rematchLudo,
  rollLudoDice,
  startLudoMatch,
  subscribeToMessages,
  subscribeToRoom,
} from '../lib/roomService';
import { FREE_WIN_BONUS } from '../lib/storage';
import { getValidPawnIndices, LUDO_COLOR_META } from '../lib/ludo';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';
import { OwnerBadge } from './OwnerBadge';
import { BotBadge } from './BotBadge';
import { SpinningCoin } from './CoinIcon';
import { Dice3D } from './Dice3D';
import { LudoBoard } from './LudoBoard';
import { RoomChatDrawer } from './RoomChatDrawer';
import { VictoryModal } from './VictoryModal';
import { AppleEmoji } from './AppleEmoji';
import { startSnakesMatch, rematchSnakes } from '../lib/snakesService';
import { startUnoMatch } from '../lib/unoService';
import { startGarticMatch } from '../lib/garticService';
import { startMonopolyMatch } from '../lib/monopolyService';
import { SnakesRoomContent } from './SnakesRoomContent';
import { UnoRoomContent } from './UnoRoomContent';
import { GarticRoomContent } from './GarticRoomContent';
import { MonopolyRoomContent } from './MonopolyRoomContent';
import {
  addBotToRoom,
  getRoomBotDifficulty,
  isBotSeat,
  runGarticBotStep,
  runLudoBotTurn,
  runMonopolyBotTurn,
  runSnakesBotTurn,
  runUnoBotTurn,
} from '../lib/botService';

const GAME_NAMES: Record<RoomDoc['game'], string> = {
  ludo: 'Ludo',
  ular_tangga: 'Ular Tangga',
  uno: 'UNO',
  gartic: 'Gartic',
  monopoli: 'Monopoli',
};

interface RoomViewProps {
  roomId: string;
  profile: PlayerProfile;
  onExit: () => void;
  onCoinChange: (delta: number, label?: string) => void;
  onMatchResult?: (won: boolean, coinDelta: number, label?: string) => void;
  onToggleMusic: () => void;
}

export const RoomView: React.FC<RoomViewProps> = ({
  roomId,
  profile,
  onExit,
  onCoinChange,
  onMatchResult,
  onToggleMusic,
}) => {
  const [room, setRoom] = useState<RoomDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [roomGone, setRoomGone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [rollingAnim, setRollingAnim] = useState(false);
  const [hopKey, setHopKey] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessageDoc[]>([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const prevDiceSeq = useRef<number>(0);
  const prevMoveSeq = useRef<number>(0);
  const prevTurnId = useRef<string | null>(null);
  const prevMsgCount = useRef<number>(0);
  const deductedMatchRef = useRef<string | null>(null);
  const awardedMatchRef = useRef<string | null>(null);
  const botBusyRef = useRef<boolean>(false);
  const chatOpenRef = useRef(chatOpen);
  chatOpenRef.current = chatOpen;
  const [addingBot, setAddingBot] = useState(false);

  // Live Firestore room subscription
  useEffect(() => {
    const unsubRoom = subscribeToRoom(
      roomId,
      (data) => {
        setLoading(false);
        if (!data) {
          setRoomGone(true);
          return;
        }
        // Check if current player was kicked
        if (!data.playerIds.includes(profile.id)) {
          setStatusNote('Kamu telah dikeluarkan dari room.');
          window.setTimeout(onExit, 1200);
          return;
        }
        setRoom(data);
      },
      () => {
        setLoading(false);
        setRoomGone(true);
      }
    );

    const unsubMsgs = subscribeToMessages(roomId, (list) => {
      setMessages(list);
      if (!chatOpenRef.current && list.length > prevMsgCount.current) {
        const diff = list.length - prevMsgCount.current;
        const newest = list[list.length - 1];
        if (newest && newest.senderId !== profile.id) {
          setUnreadCount((u) => u + diff);
          soundEngine.playChatPop();
        }
      }
      prevMsgCount.current = list.length;
    });

    return () => {
      unsubRoom();
      unsubMsgs();
    };
  }, [roomId, profile.id, onExit]);

  // Synchronized sound & 3D animation triggers across both phones
  useEffect(() => {
    if (!room) return;

    // Deduct bet once when match starts (owner never pays!)
    if (room.status === 'playing' && room.bet > 0 && !profile.isOwner) {
      const matchTag = `${room.id}-start`;
      if (deductedMatchRef.current !== matchTag) {
        deductedMatchRef.current = matchTag;
        onCoinChange(-room.bet);
      }
    }
    if (room.status === 'waiting') {
      deductedMatchRef.current = null;
      awardedMatchRef.current = null;
    }

    // Award winner payout once
    if (room.status === 'finished' && room.winnerId) {
      const seqTag =
        room.ludo?.lastMove?.seq ??
        room.snakes?.lastMove?.seq ??
        room.uno?.eventSeq ??
        room.gartic?.round ??
        room.monopoly?.noteSeq ??
        'end';
      const winTag = `${room.id}-${room.game}-${seqTag}`;
      if (awardedMatchRef.current !== winTag) {
        awardedMatchRef.current = winTag;
        soundEngine.playWin();
        if (room.winnerId === profile.id) {
          const payout = room.bet > 0 ? room.pot : FREE_WIN_BONUS;
          if (onMatchResult) {
            onMatchResult(
              true,
              profile.isOwner ? 0 : payout,
              profile.isOwner ? undefined : `+${payout.toLocaleString('id-ID')} Coin`
            );
          } else if (!profile.isOwner) {
            onCoinChange(payout, `+${payout.toLocaleString('id-ID')} Coin`);
          }
        } else if (onMatchResult) {
          onMatchResult(false, 0);
        }
        deductedMatchRef.current = null;
      }
    }

    const ludo = room.ludo;
    if (!ludo) return;

    if (ludo.diceSeq > prevDiceSeq.current) {
      prevDiceSeq.current = ludo.diceSeq;
      setRollingAnim(true);
      soundEngine.playDiceRoll();
      const t = window.setTimeout(() => setRollingAnim(false), 680);
      return () => window.clearTimeout(t);
    }
  }, [room, profile.id, profile.isOwner, onCoinChange, onMatchResult]);

  useEffect(() => {
    const ludo = room?.ludo;
    if (!ludo) return;
    const move = ludo.lastMove;
    if (move && move.seq > prevMoveSeq.current) {
      prevMoveSeq.current = move.seq;
      if (move.pawnIndex >= 0) {
        setHopKey(`${move.playerId}-${move.pawnIndex}`);
        window.setTimeout(() => setHopKey(null), 350);
        if (move.capturedPlayerId) {
          soundEngine.playCapture();
        } else {
          soundEngine.playPawnHop();
        }
      }
    }

    const currentTurnPid = ludo.turnOrder[ludo.turnIndex] ?? null;
    if (currentTurnPid && currentTurnPid !== prevTurnId.current) {
      prevTurnId.current = currentTurnPid;
      if (currentTurnPid === profile.id && room?.status === 'playing') {
        soundEngine.playYourTurn();
      }
    }
  }, [room?.ludo, room?.status, profile.id]);

  // Host-authoritative automatic Bot AI runner across all 5 games
  useEffect(() => {
    if (!room || room.status !== 'playing' || room.hostId !== profile.id) return;
    const hasBot = room.playerIds.some((pid) => isBotSeat(room.seats[pid], pid));
    if (!hasBot) return;

    const difficulty = getRoomBotDifficulty(room.id);

    // Gartic needs periodic polling so bot guessers react as time progresses
    if (room.game === 'gartic' && room.gartic) {
      const tick = async () => {
        if (botBusyRef.current) return;
        botBusyRef.current = true;
        try {
          await runGarticBotStep(room, difficulty);
        } catch (err) {
          console.warn('Gartic bot step skipped:', err);
        } finally {
          botBusyRef.current = false;
        }
      };
      const firstDelay = window.setTimeout(() => void tick(), 950);
      const interval = window.setInterval(() => void tick(), 2200);
      return () => {
        window.clearTimeout(firstDelay);
        window.clearInterval(interval);
      };
    }

    let activeTurnPid: string | null = null;
    let delayMs = difficulty === 'pro' ? 850 : difficulty === 'jago' ? 1050 : 1250;

    if (room.game === 'ludo' && room.ludo) {
      activeTurnPid = room.ludo.turnOrder[room.ludo.turnIndex] ?? null;
      if (room.ludo.phase === 'move') delayMs = 780;
    } else if (room.game === 'ular_tangga' && room.snakes) {
      activeTurnPid = room.snakes.turnOrder[room.snakes.turnIndex] ?? null;
      delayMs = 1150;
    } else if (room.game === 'uno' && room.uno) {
      activeTurnPid = room.uno.turnOrder[room.uno.turnIndex] ?? null;
      delayMs = room.uno.drawnCard ? 850 : 1200;
    } else if (room.game === 'monopoli' && room.monopoly) {
      activeTurnPid = room.monopoly.turnOrder[room.monopoly.turnIndex] ?? null;
      delayMs = room.monopoly.phase === 'card_reveal' ? 1500 : 1000;
    }

    if (!activeTurnPid || !isBotSeat(room.seats[activeTurnPid], activeTurnPid)) return;

    const timer = window.setTimeout(async () => {
      if (botBusyRef.current) return;
      botBusyRef.current = true;
      try {
        if (room.game === 'ludo') await runLudoBotTurn(room, activeTurnPid!, difficulty);
        else if (room.game === 'ular_tangga') await runSnakesBotTurn(room, activeTurnPid!);
        else if (room.game === 'uno') await runUnoBotTurn(room, activeTurnPid!, difficulty);
        else if (room.game === 'monopoli') await runMonopolyBotTurn(room, activeTurnPid!, difficulty);
      } catch (err) {
        console.warn('Bot move skipped:', err);
      } finally {
        botBusyRef.current = false;
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [room, profile.id]);

  const handleCopyCode = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatusNote(`Kode room: ${roomId}`);
    }
  };

  const handleShareCode = async () => {
    soundEngine.playClick();
    const gName = room ? GAME_NAMES[room.game] : 'MABARVERSE';
    const shareText = `Yuk mabar ${gName} di MABARVERSE! Masuk room pakai kode: ${roomId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'MABARVERSE Room', text: shareText });
        return;
      } catch {
        // fallback to copy
      }
    }
    await handleCopyCode();
  };

  const handleLeave = async () => {
    soundEngine.playClick();
    await leaveRoom(roomId, profile.id);
    onExit();
  };

  const handleStart = async () => {
    if (!room) return;
    soundEngine.unlock();
    soundEngine.playClick();
    let res: { ok: boolean; error?: string } = { ok: false };
    if (room.game === 'ludo') res = await startLudoMatch(roomId, profile.id);
    else if (room.game === 'ular_tangga') res = await startSnakesMatch(roomId, profile.id);
    else if (room.game === 'uno') res = await startUnoMatch(roomId, profile.id);
    else if (room.game === 'gartic') res = await startGarticMatch(roomId, profile.id);
    else if (room.game === 'monopoli') res = await startMonopolyMatch(roomId, profile.id);

    if (!res.ok && res.error) {
      soundEngine.playError();
      setStatusNote(res.error);
      window.setTimeout(() => setStatusNote(null), 2600);
    }
  };

  const handleAddBot = async () => {
    if (!room || addingBot) return;
    soundEngine.playClick();
    setAddingBot(true);
    const res = await addBotToRoom(roomId, profile.id);
    setAddingBot(false);
    if (!res.ok && res.error) {
      soundEngine.playError();
      setStatusNote(res.error);
      window.setTimeout(() => setStatusNote(null), 2600);
    }
  };

  const handleRoll = async () => {
    soundEngine.unlock();
    setRollingAnim(true);
    soundEngine.playDiceRoll();
    const rolled = await rollLudoDice(roomId, profile.id);
    if (rolled === null) {
      setRollingAnim(false);
    }
  };

  const handleMove = async (pawnIndex: number) => {
    soundEngine.unlock();
    soundEngine.playPawnHop();
    await moveLudoPawn(roomId, profile.id, pawnIndex);
  };

  const handleRematch = async () => {
    if (!room) return;
    soundEngine.unlock();
    soundEngine.playClick();
    if (!profile.isOwner && room.bet > 0 && profile.coins < room.bet) {
      soundEngine.playError();
      setStatusNote('Coin kamu tidak cukup untuk main lagi dengan taruhan ini.');
      return;
    }
    if (room.game === 'ludo') await rematchLudo(roomId);
    else if (room.game === 'ular_tangga') await rematchSnakes(roomId);
    else if (room.game === 'uno') await startUnoMatch(roomId, room.hostId);
    else if (room.game === 'gartic') await startGarticMatch(roomId, room.hostId);
    else if (room.game === 'monopoli') await startMonopolyMatch(roomId, room.hostId);
  };

  if (loading) {
    return (
      <div className="relative z-10 flex min-h-[100dvh] items-center justify-center">
        <div className="glass-3d rounded-3xl px-8 py-6 text-center">
          <SpinningCoin size={34} className="mx-auto mb-3" />
          <p className="font-display text-base font-bold text-white">Menyambungkan ke Room {roomId}...</p>
        </div>
      </div>
    );
  }

  if (roomGone || !room) {
    return (
      <div className="relative z-10 flex min-h-[100dvh] items-center justify-center px-4">
        <div className="glass-3d w-full max-w-sm rounded-3xl p-6 text-center">
          <h2 className="font-display text-xl font-bold text-white">Room Sudah Ditutup</h2>
          <p className="mt-1.5 text-sm text-purple-200/80">
            Room ini sudah tidak aktif atau semua pemain telah keluar.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="btn-3d btn-3d-primary mt-5 w-full rounded-2xl py-3 font-display text-sm font-bold text-white"
          >
            Kembali ke Lobby
          </button>
        </div>
      </div>
    );
  }

  const isHost = room.hostId === profile.id;
  const ludo = room.ludo;
  const activePid = ludo ? ludo.turnOrder[ludo.turnIndex] : null;
  const isMyTurn = room.status === 'playing' && activePid === profile.id;
  const activeSeat = activePid ? room.seats[activePid] : null;
  const myPositions = ludo?.positions[profile.id] ?? [-1, -1, -1, -1];
  const canAutoMoveCount =
    isMyTurn && ludo?.phase === 'move' && ludo.diceValue
      ? getValidPawnIndices(myPositions, ludo.diceValue).length
      : 0;

  return (
    <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-4xl flex-col px-3 pb-24 pt-2.5 sm:px-5 sm:pt-4">
      {/* Compact Room Header */}
      <header className="glass-3d flex items-center justify-between gap-2 rounded-2xl px-2.5 py-2 sm:px-4">
        <button
          type="button"
          onClick={() => void handleLeave()}
          aria-label="Kembali ke Home"
          className="btn-3d btn-3d-dark flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-purple-100"
        >
          <Home className="h-4 w-4 text-pink-300" />
          <span>Home</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="font-display text-sm font-bold tracking-widest text-white tabular-nums">
            {room.id}
          </span>
          <span className="text-purple-400">·</span>
          <div className="flex items-center gap-1 text-xs font-bold text-yellow-200 tabular-nums">
            <SpinningCoin size={14} />
            <span>{room.bet === 0 ? 'Gratis' : room.pot.toLocaleString('id-ID')}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="hidden items-center gap-1 rounded-xl border border-yellow-300/30 bg-[#0e0624]/80 px-2.5 py-1.5 sm:flex">
            <SpinningCoin size={14} />
            <span className="font-display text-xs font-bold text-yellow-200 tabular-nums">
              {profile.isOwner ? '∞' : profile.coins.toLocaleString('id-ID')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onToggleMusic();
            }}
            aria-label={profile.musicEnabled ? 'Matikan musik' : 'Nyalakan musik'}
            className="btn-3d btn-3d-dark flex h-10 w-10 items-center justify-center rounded-xl text-purple-100"
          >
            {profile.musicEnabled ? (
              <Music className="h-4 w-4 text-pink-300" />
            ) : (
              <VolumeX className="h-4 w-4 text-purple-300/70" />
            )}
          </button>
        </div>
      </header>

      {statusNote && (
        <div className="animate-pop-in mx-auto mt-3 rounded-xl border border-pink-400/45 bg-pink-500/20 px-4 py-2 text-center text-xs font-bold text-white">
          {statusNote}
        </div>
      )}

      {/* ---------------- WAITING ROOM LOBBY ---------------- */}
      {room.status === 'waiting' && (
        <div className="mx-auto mt-5 w-full max-w-md space-y-4">
          <div className="glass-3d animate-pop-in rounded-3xl p-5 text-center">
            <p className="text-xs font-bold tracking-wider text-purple-200/80 uppercase">
              Kode Room {GAME_NAMES[room.game]}
            </p>
            <p className="mt-1 font-display text-4xl font-bold tracking-[0.22em] text-white drop-shadow-[0_0_16px_rgba(236,72,153,0.65)]">
              {room.id}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopyCode()}
                className="btn-3d btn-3d-dark flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-2 font-display text-xs font-bold text-white"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Tersalin!' : 'Salin Kode'}
              </button>
              <button
                type="button"
                onClick={() => void handleShareCode()}
                className="btn-3d btn-3d-cyan flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-3 py-2 font-display text-xs font-bold text-white"
              >
                <Share2 className="h-4 w-4" />
                Bagikan
              </button>
            </div>

            <div className="mt-4 flex items-center justify-center gap-4 text-xs font-semibold text-purple-200/90">
              <span>Pemain: {room.playerIds.length}/{room.maxPlayers}</span>
              <span>·</span>
              <span>
                Taruhan: {room.bet === 0 ? 'Gratis' : `${room.bet.toLocaleString('id-ID')} coin`}
              </span>
            </div>
          </div>

          {/* Player Slots */}
          <div className="glass-3d rounded-3xl p-4 space-y-2.5">
            <h2 className="px-1 font-display text-sm font-bold text-purple-100">
              Daftar Pemain
            </h2>
            {room.playerIds.map((pid) => {
              const seat = room.seats[pid];
              if (!seat) return null;
              const colorMeta = LUDO_COLOR_META[seat.color];
              const isSeatHost = room.hostId === pid;
              return (
                <div
                  key={pid}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-purple-300/20 bg-white/5 px-3 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayerAvatar
                      gender={seat.gender}
                      avatarId={seat.avatarId}
                      color={seat.avatarColor}
                      isOwner={seat.isOwner}
                      size={42}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-display text-sm font-bold text-white">
                          {seat.name}
                        </span>
                        {seat.isOwner && <OwnerBadge compact />}
                        {seat.isBot && <BotBadge compact />}
                        {isSeatHost && (
                          <Crown className="h-3.5 w-3.5 shrink-0 fill-yellow-300 text-yellow-300" />
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-purple-200/80">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-white/50"
                          style={{ backgroundColor: colorMeta.primary }}
                        />
                        <span>Pion {colorMeta.name}</span>
                        {isSeatHost && <span>· Host</span>}
                      </div>
                    </div>
                  </div>

                  {/* Host kick button (Owner is 100% immune!) */}
                  {isHost && pid !== profile.id && !seat.isOwner && (
                    <button
                      type="button"
                      onClick={() => void kickPlayer(roomId, profile.id, pid)}
                      aria-label={`Keluarkan ${seat.name}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-200 hover:bg-rose-500/40"
                    >
                      <UserMinus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}

            {Array.from({ length: Math.max(0, room.maxPlayers - room.playerIds.length) }, (_, idx) => (
              <div
                key={`empty-${idx}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-purple-400/25 px-3 py-2.5 text-xs font-medium text-purple-300/60"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-purple-300/40">
                    ?
                  </span>
                  <span>Menunggu teman masuk...</span>
                </div>
                {isHost && idx === 0 && room.bet === 0 && (
                  <button
                    type="button"
                    disabled={addingBot}
                    onClick={() => void handleAddBot()}
                    className="btn-3d btn-3d-cyan inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 font-display text-[11px] font-bold text-white disabled:opacity-60"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    <span>{addingBot ? '...' : '+ Bot'}</span>
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Start CTA or Waiting Status */}
          {isHost ? (
            <button
              type="button"
              disabled={room.playerIds.length < 2}
              onClick={() => void handleStart()}
              className="btn-3d btn-3d-green flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 font-display text-lg font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="h-5 w-5 fill-white" />
              {room.playerIds.length < 2 ? 'Menunggu Pemain ke-2...' : `Mulai ${GAME_NAMES[room.game]}!`}
            </button>
          ) : (
            <div className="glass-3d rounded-2xl py-3.5 text-center font-display text-sm font-bold text-purple-100">
              Menunggu Host memulai permainan... <AppleEmoji emoji="⏳" size={16} />
            </div>
          )}
        </div>
      )}

      {/* ---------------- ACTIVE LUDO BOARD ---------------- */}
      {(room.status === 'playing' || room.status === 'finished') && room.game === 'ludo' && ludo && (
        <div className="mt-3 flex flex-1 flex-col gap-3">
          {/* Player Turn Cards */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {ludo.turnOrder.map((pid) => {
              const seat = room.seats[pid];
              if (!seat) return null;
              const isTurn = activePid === pid && room.status === 'playing';
              const meta = LUDO_COLOR_META[seat.color];
              const doneCount = (ludo.positions[pid] ?? []).filter((v) => v === 56).length;
              return (
                <div
                  key={pid}
                  className={`flex items-center gap-2 rounded-2xl border px-2.5 py-2 transition-all ${
                    isTurn
                      ? 'border-yellow-300 bg-white/15 shadow-[0_0_20px_rgba(250,204,21,0.4)] scale-[1.02]'
                      : 'border-purple-300/20 bg-[#140930]/75 opacity-80'
                  }`}
                >
                  <PlayerAvatar
                    gender={seat.gender}
                    avatarId={seat.avatarId}
                    color={seat.avatarColor}
                    isOwner={seat.isOwner}
                    size={34}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span className="truncate font-display text-xs font-bold text-white">
                        {seat.name}
                      </span>
                      {seat.isOwner && <OwnerBadge compact />}
                      {seat.isBot && <BotBadge compact />}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-purple-200/85 tabular-nums">
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: meta.primary }}
                      />
                      <span>{doneCount}/4 Finish</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Last Move Live Ticker */}
          <div className="text-center text-xs font-bold text-purple-100/90 sm:text-sm">
            {ludo.lastMove?.note ? (
              <span>{ludo.lastMove.note}</span>
            ) : (
              <span>
                Giliran <strong className="text-yellow-200">{activeSeat?.name}</strong> untuk lempar dadu!
              </span>
            )}
          </div>

          {/* 15x15 3D Ludo Board */}
          <LudoBoard
            ludo={ludo}
            seats={room.seats}
            myId={profile.id}
            isMyTurn={isMyTurn}
            onMovePawn={(idx) => void handleMove(idx)}
            hopKey={hopKey}
          />

          {/* Bottom 3D Dice Control Dock (Thumb Zone) */}
          <div className="glass-3d mx-auto flex w-full max-w-[460px] items-center justify-between gap-3 rounded-3xl px-4 py-3">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-white sm:text-base">
                {isMyTurn ? (
                  ludo.phase === 'roll' ? (
                    <>
                      Giliran Kamu! <AppleEmoji emoji="🎲" size={18} />
                    </>
                  ) : (
                    <>
                      Pilih {canAutoMoveCount} pion yang berkedip!
                    </>
                  )
                ) : (
                  <>Giliran {activeSeat?.name ?? 'teman'}...</>
                )}
              </p>
              <p className="text-[11px] font-medium text-purple-200/80">
                {isMyTurn && ludo.phase === 'roll'
                  ? 'Tap dadu untuk mengocok'
                  : isMyTurn && ludo.phase === 'move'
                    ? `Angka dadu: ${ludo.diceValue}`
                    : 'Tunggu lawan selesai jalan'}
              </p>
            </div>

            <Dice3D
              value={ludo.diceValue ?? 6}
              rolling={rollingAnim}
              size={58}
              disabled={!isMyTurn || ludo.phase !== 'roll'}
              glowColor={activeSeat ? LUDO_COLOR_META[activeSeat.color].primary : '#ec4899'}
              onClick={() => void handleRoll()}
            />
          </div>
        </div>
      )}

      {/* ---------------- ULAR TANGGA ---------------- */}
      {(room.status === 'playing' || room.status === 'finished') && room.game === 'ular_tangga' && room.snakes && (
        <SnakesRoomContent room={room} profile={profile} />
      )}

      {/* ---------------- UNO ---------------- */}
      {(room.status === 'playing' || room.status === 'finished') && room.game === 'uno' && room.uno && (
        <UnoRoomContent room={room} profile={profile} />
      )}

      {/* ---------------- GARTIC ---------------- */}
      {(room.status === 'playing' || room.status === 'finished') && room.game === 'gartic' && room.gartic && (
        <GarticRoomContent room={room} profile={profile} />
      )}

      {/* ---------------- MONOPOLI ---------------- */}
      {(room.status === 'playing' || room.status === 'finished') && room.game === 'monopoli' && room.monopoly && (
        <MonopolyRoomContent room={room} profile={profile} />
      )}

      {/* Room Chat Drawer */}
      <RoomChatDrawer
        roomId={roomId}
        profile={profile}
        messages={messages}
        isOpen={chatOpen}
        unreadCount={unreadCount}
        onToggleOpen={() => {
          setChatOpen((open) => {
            if (!open) setUnreadCount(0);
            return !open;
          });
        }}
      />

      {/* Victory Modal */}
      {room.status === 'finished' && room.winnerId && (
        <VictoryModal
          winnerSeat={room.seats[room.winnerId] ?? null}
          winnerName={room.winnerName ?? room.seats[room.winnerId]?.name ?? 'Pemenang'}
          isMeWinner={room.winnerId === profile.id}
          rewardAmount={room.bet > 0 ? room.pot : FREE_WIN_BONUS}
          isOwnerWinner={Boolean(room.seats[room.winnerId]?.isOwner)}
          onRematch={() => void handleRematch()}
          onExit={() => void handleLeave()}
        />
      )}
    </div>
  );
};
