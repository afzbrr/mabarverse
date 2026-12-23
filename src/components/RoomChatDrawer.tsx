import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Reply, Send, Smile, X } from 'lucide-react';
import { ChatMessageDoc, ChatReplyRef, PlayerProfile } from '../types/game';
import { sendChatMessage, toggleMessageReaction } from '../lib/roomService';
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

interface RoomChatDrawerProps {
  roomId: string;
  profile: PlayerProfile;
  messages: ChatMessageDoc[];
  isOpen: boolean;
  unreadCount: number;
  onToggleOpen: () => void;
}

export const RoomChatDrawer: React.FC<RoomChatDrawerProps> = ({
  roomId,
  profile,
  messages,
  isOpen,
  unreadCount,
  onToggleOpen,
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
    await sendChatMessage({
      roomId,
      profile,
      text: content,
      isBigEmoji: big,
      replyTo: currentReply,
    });
  };

  const handlePickEmoji = (nativeEmoji: string) => {
    soundEngine.playClick();
    // If input empty, let user either send big emoji or keep typing — insert into input smoothly!
    setText((prev) => prev + nativeEmoji);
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
    <>
      {/* Floating Chat Toggle Button (always easy to tap without blocking board) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playClick();
            onToggleOpen();
          }}
          aria-label="Buka chat room"
          className="btn-3d btn-3d-primary fixed bottom-4 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-2xl text-white"
        >
          <MessageCircle className="h-6 w-6" />
          {unreadCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-[24px] items-center justify-center rounded-full border-2 border-[#080316] bg-rose-500 px-1 font-display text-[11px] font-bold text-white tabular-nums shadow-lg">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Slide-up Glass Chat Drawer */}
      {isOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-lg px-2 pb-2 sm:bottom-4 sm:right-4 sm:left-auto sm:mx-0 sm:w-[370px] sm:px-0">
          <div className="glass-3d animate-slide-up flex max-h-[68dvh] flex-col overflow-hidden rounded-3xl sm:max-h-[540px]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-purple-400/20 px-4 py-3">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-pink-300" />
                <h3 className="font-display text-sm font-bold text-white">
                  Chat Room {roomId}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowPicker(false);
                  onToggleOpen();
                }}
                aria-label="Tutup chat"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-purple-200 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div
              className="thin-scroll flex-1 space-y-3 overflow-y-auto px-3 py-3"
              onClick={() => setReactTargetId(null)}
            >
              {messages.length === 0 && (
                <div className="py-10 text-center text-xs text-purple-200/65">
                  Belum ada obrolan. Sapa temanmu dulu yuk!{' '}
                  <AppleEmoji emoji="👋" size={16} />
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
                    className={`group relative flex items-end gap-2 ${isMe ? 'flex-row-reverse' : ''}`}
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
                        size={28}
                        className="mb-1"
                      />
                    )}

                    <div className={`max-w-[78%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                      {/* Sender header */}
                      <div className={`mb-0.5 flex items-center gap-1.5 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                        <span className="text-[11px] font-bold text-purple-200">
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
                              ? 'rounded-br-md bg-gradient-to-br from-fuchsia-500/85 to-indigo-600/85 text-white shadow-md'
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

                      {/* Active Reactions */}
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
                                  void toggleMessageReaction({
                                    roomId,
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

                      {/* Quick action buttons (reply / react) */}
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

                      {/* Reaction popover bar */}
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
                                void toggleMessageReaction({
                                  roomId,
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
                <AppleEmojiPicker onSelect={handlePickEmoji} />
              </div>
            )}

            {/* Input Bar */}
            <form
              onSubmit={(e) => void handleSend(e)}
              className="flex items-center gap-2 border-t border-purple-400/25 bg-[#0e0624]/80 px-2.5 py-2.5 pb-safe"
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
                placeholder="Ketik pesan..."
                className="h-10 min-w-0 flex-1 rounded-xl border border-purple-400/25 bg-white/10 px-3 text-sm text-white placeholder-purple-300/50 outline-none focus:border-pink-400"
              />

              <button
                type="submit"
                disabled={!text.trim()}
                aria-label="Kirim pesan"
                className="btn-3d btn-3d-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
