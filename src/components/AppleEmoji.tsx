import React, { useMemo, useState } from 'react';
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';

// Build fast lookup from native emoji string -> Apple unified hex code
const APPLE_CDN_BASE = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.0.1/img/apple/64';

interface EmojiDataSkin {
  unified: string;
  native: string;
}
interface EmojiDataEntry {
  id: string;
  skins: EmojiDataSkin[];
}

const nativeToUnifiedMap = new Map<string, string>();
const emojisDict = (data as unknown as { emojis: Record<string, EmojiDataEntry> }).emojis;

for (const key of Object.keys(emojisDict)) {
  const entry = emojisDict[key];
  if (!entry?.skins) continue;
  for (const skin of entry.skins) {
    if (skin.native && skin.unified) {
      nativeToUnifiedMap.set(skin.native, skin.unified);
      nativeToUnifiedMap.set(skin.native.replace(/\uFE0F/g, ''), skin.unified);
    }
  }
}

export function getAppleEmojiUnified(native: string): string {
  const direct = nativeToUnifiedMap.get(native);
  if (direct) return direct.toLowerCase();
  const stripped = nativeToUnifiedMap.get(native.replace(/\uFE0F/g, ''));
  if (stripped) return stripped.toLowerCase();
  // Fallback: compute codepoint hex string directly from Unicode codepoints
  const points: string[] = [];
  for (const ch of Array.from(native)) {
    const cp = ch.codePointAt(0);
    if (cp !== undefined) {
      points.push(cp.toString(16).toLowerCase());
    }
  }
  return points.join('-');
}

export function getAppleEmojiUrl(native: string): string {
  const unified = getAppleEmojiUnified(native);
  return `${APPLE_CDN_BASE}/${unified}.png`;
}

// Comprehensive Unicode emoji regex (supports ZWJ, skin tones, flags, variation selectors)
const EMOJI_REGEX =
  /(\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*)/gu;

export function isOnlyEmoji(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  const matches = trimmed.match(EMOJI_REGEX);
  if (!matches || matches.length === 0 || matches.length > 3) return false;
  const remainder = trimmed.replace(EMOJI_REGEX, '').replace(/\s+/g, '');
  return remainder.length === 0;
}

export interface AppleEmojiProps {
  emoji: string;
  size?: number;
  className?: string;
  alt?: string;
}

export const AppleEmoji: React.FC<AppleEmojiProps> = ({
  emoji,
  size = 20,
  className = '',
  alt,
}) => {
  const [fallbackIdx, setFallbackIdx] = useState(0);
  const candidates = useMemo(() => {
    const primary = getAppleEmojiUnified(emoji);
    const noFe0f = primary.replace(/-fe0f/g, '');
    const list = [primary];
    if (noFe0f !== primary) list.push(noFe0f);
    return list;
  }, [emoji]);

  const currentUnified = candidates[Math.min(fallbackIdx, candidates.length - 1)];
  const src = `${APPLE_CDN_BASE}/${currentUnified}.png`;

  return (
    <img
      src={src}
      alt={alt ?? ''}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => {
        if (fallbackIdx < candidates.length - 1) {
          setFallbackIdx((i) => i + 1);
        }
      }}
      className={`inline-block align-[-0.2em] select-none object-contain shrink-0 ${className}`}
      style={{ width: size, height: size }}
    />
  );
};

export interface AppleEmojiTextProps {
  text: string;
  emojiSize?: number;
  className?: string;
}

export const AppleEmojiText: React.FC<AppleEmojiTextProps> = ({
  text,
  emojiSize = 19,
  className = '',
}) => {
  const parts = useMemo(() => {
    const out: Array<{ type: 'text' | 'emoji'; value: string }> = [];
    let lastIndex = 0;
    const regex = new RegExp(EMOJI_REGEX.source, 'gu');
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        out.push({ type: 'text', value: text.slice(lastIndex, match.index) });
      }
      out.push({ type: 'emoji', value: match[0] });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
      out.push({ type: 'text', value: text.slice(lastIndex) });
    }
    return out;
  }, [text]);

  return (
    <span className={className}>
      {parts.map((part, idx) =>
        part.type === 'emoji' ? (
          <AppleEmoji key={idx} emoji={part.value} size={emojiSize} className="mx-[1px]" />
        ) : (
          <React.Fragment key={idx}>{part.value}</React.Fragment>
        )
      )}
    </span>
  );
};

export const QUICK_REACTION_EMOJIS = ['😂', '🔥', '❤️', '😱', '👏', '😭'] as const;

export interface AppleEmojiPickerProps {
  onSelect: (emojiNative: string) => void;
}

export const AppleEmojiPicker: React.FC<AppleEmojiPickerProps> = ({ onSelect }) => {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-purple-400/30 bg-[#130a2c]/95 shadow-2xl">
      <Picker
        data={data}
        set="apple"
        theme="dark"
        previewPosition="none"
        skinTonePosition="none"
        perLine={8}
        maxFrequentRows={1}
        emojiSize={28}
        emojiButtonSize={38}
        locale="id"
        onEmojiSelect={(emoji: { native?: string }) => {
          if (emoji?.native) onSelect(emoji.native);
        }}
      />
    </div>
  );
};
