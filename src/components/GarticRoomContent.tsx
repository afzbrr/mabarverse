import React, { useEffect, useRef, useState } from 'react';
import { Clock, Send, Trophy } from 'lucide-react';
import { GarticStrokeDoc, PlayerProfile, RoomDoc } from '../types/game';
import {
  advanceGarticPhase,
  chooseGarticWord,
  getGarticSecretWord,
  revealGarticHintLetter,
  submitGarticGuess,
  subscribeToGarticStrokes,
} from '../lib/garticService';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';
import { OwnerBadge } from './OwnerBadge';
import { BotBadge } from './BotBadge';
import { GarticCanvas } from './GarticCanvas';
import { AppleEmoji } from './AppleEmoji';

interface GarticRoomContentProps {
  room: RoomDoc;
  profile: PlayerProfile;
}

export const GarticRoomContent: React.FC<GarticRoomContentProps> = ({ room, profile }) => {
  const g = room.gartic;
  const [strokes, setStrokes] = useState<GarticStrokeDoc[]>([]);
  const [secretWord, setSecretWord] = useState<string>('');
  const [guessText, setGuessText] = useState('');
  const [guessFeedback, setGuessFeedback] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const lastClearSeenRef = useRef<number>(g?.clearSeq ?? 0);
  const hintTriggeredRef = useRef<Set<number>>(new Set());

  const drawerId = g ? g.turnOrder[g.drawerIndex] : '';
  const isDrawer = drawerId === profile.id;
  const isHost = room.hostId === profile.id;
  const alreadyGuessed = Boolean(g?.guessedIds.includes(profile.id));

  // Subscribe to realtime drawing strokes for current round
  useEffect(() => {
    if (!g) return;
    hintTriggeredRef.current = new Set();
    const unsub = subscribeToGarticStrokes(room.id, g.roundKey, (list) => {
      setStrokes(list);
    });
    return unsub;
  }, [room.id, g?.roundKey]);

  // Clear local visible strokes when clearSeq bumps
  useEffect(() => {
    if (!g) return;
    if (g.clearSeq !== lastClearSeenRef.current) {
      lastClearSeenRef.current = g.clearSeq;
      setStrokes([]);
    }
  }, [g?.clearSeq]);

  // Drawer loads their own secret word
  useEffect(() => {
    if (!g || !isDrawer || g.phase !== 'drawing') {
      setSecretWord('');
      return;
    }
    void getGarticSecretWord(room.id).then(setSecretWord);
  }, [room.id, g?.phase, g?.roundKey, isDrawer]);

  // Live countdown timer + auto-hint reveal + auto phase advance (driven by host/drawer)
  useEffect(() => {
    if (!g || room.status !== 'playing') return;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((g.turnEndsAt - Date.now()) / 1000));
      setSecondsLeft(rem);

      if (g.phase === 'drawing' && (isHost || isDrawer)) {
        if (rem === 50 && !hintTriggeredRef.current.has(50)) {
          hintTriggeredRef.current.add(50);
          void revealGarticHintLetter(room.id);
        }
        if (rem === 28 && !hintTriggeredRef.current.has(28)) {
          hintTriggeredRef.current.add(28);
          void revealGarticHintLetter(room.id);
        }
      }

      if (rem === 0 && (isHost || isDrawer)) {
        void advanceGarticPhase(room.id);
      }
    };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [room.id, room.status, g?.phase, g?.turnEndsAt, isHost, isDrawer]);

  if (!g) return null;

  const sortedScores = [...g.turnOrder].sort(
    (a, b) => (g.scores[b] ?? 0) - (g.scores[a] ?? 0)
  );
  const drawerSeat = room.seats[drawerId];

  const handleGuessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = guessText.trim();
    if (!text || isDrawer || alreadyGuessed || g.phase !== 'drawing') return;
    setGuessText('');
    const result = await submitGarticGuess(room.id, profile.id, text);
    if (result === 'correct') {
      soundEngine.playWin();
      setGuessFeedback('Benar! Kamu dapet poin!');
    } else if (result === 'wrong') {
      soundEngine.playError();
      setGuessFeedback(`"${text}" belum tepat, coba lagi!`);
    }
    window.setTimeout(() => setGuessFeedback(null), 2200);
  };

  // Render underscore hint strip for guessers
  const renderHintWord = () => {
    if (isDrawer && secretWord) return secretWord.toUpperCase();
    if (g.phase === 'reveal' && g.revealedWord) return g.revealedWord.toUpperCase();
    if (g.wordLength <= 0) return '...';
    const parts: React.ReactNode[] = [];
    for (let i = 0; i < g.wordLength; i++) {
      if (g.wordSpaces.includes(i)) {
        parts.push(<span key={i} className="mx-2" />);
      } else {
        const revealed = g.hintChars?.[String(i)];
        parts.push(
          <span
            key={i}
            className="mx-0.5 inline-flex h-7 min-w-[16px] items-center justify-center border-b-2 border-cyan-300 font-display text-sm font-bold text-white"
          >
            {revealed || ''}
          </span>
        );
      }
    }
    return parts;
  };

  return (
    <div className="mt-3 flex flex-1 flex-col gap-3">
      {/* Top Info Strip: Round, Secret Word / Hint, Timer */}
      <div className="glass-3d flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5">
        <div className="text-xs font-bold text-purple-200 tabular-nums">
          Ronde {g.round}/{g.maxRounds}
        </div>

        <div className="flex min-h-[28px] items-center justify-center">
          {g.phase === 'choosing' ? (
            <span className="font-display text-xs font-bold text-yellow-200">
              {isDrawer ? 'Pilih 1 kata rahasia!' : `${drawerSeat?.name ?? 'Pelukis'} memilih kata...`}
            </span>
          ) : (
            <div className="flex flex-wrap items-center justify-center">{renderHintWord()}</div>
          )}
        </div>

        <div
          className={`flex items-center gap-1 font-display text-sm font-bold tabular-nums ${
            secondsLeft <= 15 ? 'text-rose-300' : 'text-cyan-200'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>{secondsLeft}d</span>
        </div>
      </div>

      {/* Live Note */}
      <p className="text-center text-xs font-bold text-pink-200">{g.lastNote}</p>

      {/* Word Choice Overlay for Drawer */}
      {g.phase === 'choosing' && isDrawer ? (
        <div className="glass-3d mx-auto my-6 w-full max-w-md rounded-3xl p-6 text-center">
          <h3 className="font-display text-xl font-bold text-white">
            Pilih Kata untuk Digambar!
          </h3>
          <p className="mt-1 text-xs text-purple-200/80">
            Pemain lain cuma lihat garis petunjuk hurufnya.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2.5">
            {g.wordOptions.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  void chooseGarticWord(room.id, profile.id, w);
                }}
                className="btn-3d btn-3d-primary min-h-[50px] rounded-2xl px-4 py-3 font-display text-lg font-bold text-white"
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <GarticCanvas
          roomId={room.id}
          roundKey={g.roundKey}
          isDrawer={isDrawer && g.phase === 'drawing'}
          strokes={strokes}
          undoGroupIds={g.undoGroupIds || []}
          clearSeq={g.clearSeq || 0}
        />
      )}

      {/* Reveal Word Banner */}
      {g.phase === 'reveal' && g.revealedWord && (
        <div className="glass-3d animate-pop-in mx-auto w-full max-w-md rounded-2xl border border-yellow-300/60 px-4 py-3 text-center">
          <p className="text-xs font-semibold text-purple-200">Jawaban yang benar adalah</p>
          <p className="font-display text-2xl font-bold text-yellow-200">{g.revealedWord}</p>
        </div>
      )}

      {/* Dedicated Guess Box (SEPARATE from regular room chat!) */}
      {!isDrawer && g.phase === 'drawing' && (
        <div className="mx-auto w-full max-w-[480px]">
          <form onSubmit={(e) => void handleGuessSubmit(e)} className="flex items-center gap-2">
            <input
              type="text"
              disabled={alreadyGuessed}
              value={guessText}
              onChange={(e) => setGuessText(e.target.value)}
              placeholder={
                alreadyGuessed
                  ? 'Kamu sudah benar! Tunggu giliran selesai...'
                  : 'Ketik tebakan kata di sini...'
              }
              className="h-12 min-w-0 flex-1 rounded-2xl border border-cyan-400/50 bg-[#0e0624]/90 px-4 text-sm font-semibold text-white placeholder-purple-300/50 outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/35 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={alreadyGuessed || !guessText.trim()}
              className="btn-3d btn-3d-cyan flex h-12 items-center gap-1.5 rounded-2xl px-4 font-display text-sm font-bold text-white disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Tebak
            </button>
          </form>
          {guessFeedback && (
            <p className="mt-1.5 text-center text-xs font-bold text-yellow-200">
              {guessFeedback}
            </p>
          )}
        </div>
      )}

      {/* Live Scoreboard */}
      <div className="glass-3d mx-auto w-full max-w-[480px] rounded-2xl p-3">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-purple-200">
          <Trophy className="h-3.5 w-3.5 text-yellow-300" />
          Papan Skor
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {sortedScores.map((pid, idx) => {
            const seat = room.seats[pid];
            if (!seat) return null;
            const guessed = g.guessedIds.includes(pid);
            const drawingNow = pid === drawerId && g.phase !== 'finished';
            return (
              <div
                key={pid}
                className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 ${
                  guessed
                    ? 'border-emerald-400/60 bg-emerald-500/20'
                    : drawingNow
                      ? 'border-yellow-300/70 bg-yellow-500/15'
                      : 'border-white/10 bg-white/5'
                }`}
              >
                <PlayerAvatar
                  gender={seat.gender}
                  avatarId={seat.avatarId}
                  color={seat.avatarColor}
                  isOwner={seat.isOwner}
                  size={28}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span className="truncate font-display text-[11px] font-bold text-white">
                      {idx + 1}. {seat.name}
                    </span>
                    {seat.isOwner && <OwnerBadge compact />}
                    {seat.isBot && <BotBadge compact />}
                  </div>
                  <p className="text-[10px] font-bold text-cyan-200 tabular-nums">
                    {g.scores[pid] ?? 0} poin {drawingNow ? '· Gambar' : guessed ? '· Benar' : ''}
                    {drawingNow && <AppleEmoji emoji="🎨" size={11} className="ml-0.5" />}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
