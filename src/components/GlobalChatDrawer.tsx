import React, { useEffect, useRef, useState } from 'react';
import { Globe, Reply, Send, Smile, X } from 'lucide-react';
import { ChatMessageDoc, ChatReplyRef, PlayerProfile } from '../types/game';
import { sendGlobalMessage, toggleGlobalReaction } from '../lib/globalChatService';
import { soundEngine } from '../lib/sound';
import {
  AppleEmoji,
  AppleEmojiPicker,
  AppleEmojiText,
  isOnlyEmoji,
  QUICK_REACTION_EMOJIS,
} from './AppleEmoji';
import { OwnerBadge } from './OwnerBadge';
import { PlayerAvatar } from './PlayerAvatar';

interface GlobalChatDrawerProps {
  profile: PlayerProfile;
  messages: ChatMessageDoc[];
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalChatDrawer: React.FC<GlobalChatDrawerProps> = ({
  profile,
  messages,
  isOpen,
  onClose,
}) => {
  const [text, setText] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [replyTo, setReplyTo] = useState<ChatReplyRef | null>(null);
  const [reactTargetId, setReactTargetId] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const longPressTimer = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages.length]);

  if (!isOpen) return null;

  const handleSend = async (e?: React.FormEvent, overrideText?: string, forceBig?: boolean) => {
    if (e) e.preventDefault();
    const content = (overrideText ?? text).trim();
    if (!content) return;
    soundEngine.playChatPop();
    const big = forceBig ?? isOnlyEmoji(content);
    setText('');
    setShowPicker(false);
    const currentReply = replyTo;
    setReplyTo(null);
    await sendGlobalMessage({
      profile,
      text: content,
      isBigEmoji: big,
      replyTo: currentReply,
    });
  };

  const startLongPress = (msgId: string) => {
    if (longPressTimer.current) window.clearTimeout(longPressTimer.current);
    longPressTimer.current = window.setTimeout(() => {
      setReactTargetId(msgId);
    }, 360);
  };

  const cancelLongPress = () => {
    if (longPressTimer.current) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/65 px-2 pb-2 pt-8 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={() => {
        setShowPicker(false);
        onClose();
      }}
    >
      <div
        className="glass-3d animate-slide-up flex h-[78dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl sm:h-[600px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cyan-300/25 bg-gradient-to-r from-cyan-500/15 via-purple-500/15 to-fuchsia-500/15 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-600 text-white shadow-md">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-white sm:text-base">
                Chat Global MABARVERSE
              </h3>
              <p className="text-[11px] font-medium text-cyan-200/85">
                Terlihat oleh semua pemain secara realtime
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowPicker(false);
              onClose();
            }}
            aria-label="Tutup chat global"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Message List */}
        <div
          className="thin-scroll flex-1 space-y-3.5 overflow-y-auto px-3.5 py-3.5"
          onClick={() => setReactTargetId(null)}
        >
          {messages.length === 0 && (
            <div className="py-14 text-center text-xs text-purple-200/70">
              Belum ada obrolan global. Yuk mulai sapa semua pemain MABARVERSE!{' '}
              <AppleEmoji emoji="🌍" size={16} />
            </div>
          )}

          {messages.map((msg) => {
            const isMe = msg.senderId === profile.id;
            const reactionEntries = Object.entries(msg.reactions || {}).filter(
              ([, list]) => Array.isArray(list) && list.length > 0
            );

            return (
              <div
                key={msg.id}
                className={`group relative flex items-end gap-2.5 ${isMe ? 'flex-row-reverse' : ''}`}
                onPointerDown={() => startLongPress(msg.id)}
                onPointerUp={cancelLongPress}
                onPointerLeave={cancelLongPress}
              >
                {!isMe && (
                  <PlayerAvatar
                    gender={msg.senderGender}
                    avatarId={msg.senderAvatarId}
                    color={msg.senderAvatarColor}
                    isOwner={msg.senderIsOwner}
                    size={32}
                    className="mb-1 shrink-0"
                  />
                )}

                <div className={`flex max-w-[78%] flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  {/* Sender Header */}
                  <div className={`mb-0.5 flex items-center gap-1.5 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                    <span className="text-[11px] font-bold text-purple-100">
                      {msg.senderName}
                    </span>
                    {msg.senderIsOwner && <OwnerBadge compact />}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`relative rounded-2xl px-3 py-2 text-sm leading-snug ${
                      msg.isBigEmoji
                        ? 'bg-transparent px-1 py-0'
                        : isMe
                          ? 'rounded-br-md bg-gradient-to-br from-cyan-500/90 to-indigo-600/90 text-white shadow-md'
                          : msg.senderIsOwner
                            ? 'rounded-bl-md border border-amber-300/45 bg-amber-500/15 text-yellow-50 shadow-md'
                            : 'rounded-bl-md border border-purple-300/20 bg-white/10 text-purple-50'
                    }`}
                  >
                    {msg.replyTo && (
                      <div className="mb-1.5 rounded-lg border-l-2 border-cyan-300 bg-black/25 px-2 py-1 text-[11px]">
                        <p className="font-bold text-cyan-200">{msg.replyTo.senderName}</p>
                        <p className="truncate text-purple-100/80">
                          <AppleEmojiText text={msg.replyTo.text} emojiSize={13} />
                        </p>
                      </div>
                    )}

                    {msg.isBigEmoji ? (
                      <div className="flex items-center gap-1">
                        <AppleEmojiText text={msg.text} emojiSize={46} />
                      </div>
                    ) : (
                      <p className="break-words">
                        <AppleEmojiText text={msg.text} emojiSize={20} />
                      </p>
                    )}
                  </div>

                  {/* Reactions */}
                  {reactionEntries.length > 0 && (
                    <div className={`mt-1 flex flex-wrap gap-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                      {reactionEntries.map(([emo, userList]) => {
                        const reacted = userList.includes(profile.id);
                        return (
                          <button
                            key={emo}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              soundEngine.playClick();
                              void toggleGlobalReaction({
                                messageId: msg.id,
                                emoji: emo,
                                playerId: profile.id,
                              });
                            }}
                            className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[11px] font-bold tabular-nums transition ${
                              reacted
                                ? 'border-pink-400 bg-pink-500/30 text-white'
                                : 'border-purple-300/25 bg-black/40 text-purple-100'
                            }`}
                          >
                            <AppleEmoji emoji={emo} size={14} />
                            <span>{userList.length}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Actions */}
                  <div className={`mt-0.5 flex items-center gap-1 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundEngine.playClick();
                        setReplyTo({
                          id: msg.id,
                          senderName: msg.senderName,
                          text: msg.text,
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-purple-300/80 hover:bg-white/10 hover:text-white"
                    >
                      <Reply className="h-3 w-3" />
                      Balas
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundEngine.playClick();
                        setReactTargetId(reactTargetId === msg.id ? null : msg.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-purple-300/80 hover:bg-white/10 hover:text-white"
                    >
                      <Smile className="h-3 w-3" />
                      React
                    </button>
                  </div>

                  {reactTargetId === msg.id && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="animate-pop-in mt-1 flex items-center gap-1 rounded-2xl border border-purple-300/35 bg-[#190a36]/95 px-2 py-1.5 shadow-xl"
                    >
                      {QUICK_REACTION_EMOJIS.map((emo) => (
                        <button
                          key={emo}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setReactTargetId(null);
                            void toggleGlobalReaction({
                              messageId: msg.id,
                              emoji: emo,
                              playerId: profile.id,
                            });
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-xl transition hover:scale-125 hover:bg-white/15"
                        >
                          <AppleEmoji emoji={emo} size={22} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={listEndRef} />
        </div>

        {/* Reply Preview Bar */}
        {replyTo && (
          <div className="flex items-center justify-between gap-2 border-t border-purple-400/20 bg-black/30 px-3 py-2 text-xs">
            <div className="min-w-0">
              <p className="font-bold text-cyan-300">Membalas {replyTo.senderName}</p>
              <p className="truncate text-purple-100/80">
                <AppleEmojiText text={replyTo.text} emojiSize={13} />
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-purple-200"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        {/* Apple Emoji Picker */}
        {showPicker && (
          <div className="border-t border-purple-400/20 p-2">
            <AppleEmojiPicker
              onSelect={(nativeEmoji) => {
                soundEngine.playClick();
                setText((prev) => prev + nativeEmoji);
              }}
            />
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={(e) => void handleSend(e)}
          className="flex items-center gap-2 border-t border-purple-400/25 bg-[#0e0624]/85 px-2.5 py-2.5 pb-safe"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowPicker((v) => !v);
            }}
            aria-label="Pilih emoji Apple"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
              showPicker
                ? 'bg-pink-500 text-white'
                : 'bg-white/10 text-purple-200 hover:bg-white/20'
            }`}
          >
            <Smile className="h-5 w-5" />
          </button>

          <input
            type="text"
            maxLength={400}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setShowPicker(false)}
            placeholder="Tulis pesan ke semua pemain..."
            className="h-10 min-w-0 flex-1 rounded-xl border border-purple-400/25 bg-white/10 px-3 text-sm text-white placeholder-purple-300/50 outline-none focus:border-cyan-400"
          />

          <button
            type="submit"
            disabled={!text.trim()}
            aria-label="Kirim pesan global"
            className="btn-3d btn-3d-cyan flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white disabled:opacity-45"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
