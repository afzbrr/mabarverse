import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { ChatMessageDoc, ChatReplyRef, PlayerProfile } from '../types/game';
import { db, handleFirestoreError, OperationType } from './firebase';

function makeGlobalMsgId(): string {
  const arr = new Uint8Array(6);
  crypto.getRandomValues(arr);
  const hex = Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `gc_${Date.now().toString(36)}_${hex}`;
}

export function subscribeToGlobalChat(
  onData: (messages: ChatMessageDoc[]) => void
): () => void {
  const q = query(
    collection(db, 'globalChat'),
    orderBy('createdAt', 'desc'),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as ChatMessageDoc)
        .reverse();
      onData(list);
    },
    (error) => {
      console.warn('Global chat listener error:', error);
    }
  );
}

export async function sendGlobalMessage(params: {
  profile: PlayerProfile;
  text: string;
  isBigEmoji: boolean;
  replyTo?: ChatReplyRef | null;
}): Promise<void> {
  const trimmed = params.text.trim().slice(0, 400);
  if (!trimmed) return;
  const msgId = makeGlobalMsgId();
  const ref = doc(db, 'globalChat', msgId);
  const safeReply: ChatReplyRef | null = params.replyTo
    ? {
        id: String(params.replyTo.id).slice(0, 80),
        senderName: String(params.replyTo.senderName).slice(0, 24),
        text: String(params.replyTo.text).slice(0, 120),
      }
    : null;

  const payload: ChatMessageDoc = {
    id: msgId,
    senderId: params.profile.id,
    senderName: params.profile.name.slice(0, 24),
    senderAvatarId: params.profile.avatarId ? params.profile.avatarId.slice(0, 24) : undefined,
    senderAvatarColor: params.profile.avatarColor.slice(0, 32),
    senderGender: params.profile.gender,
    senderIsOwner: params.profile.isOwner,
    text: trimmed,
    isBigEmoji: params.isBigEmoji,
    replyTo: safeReply,
    reactions: {},
    createdAt: serverTimestamp(),
  };

  if (payload.senderAvatarId === undefined) {
    delete payload.senderAvatarId;
  }

  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `globalChat/${msgId}`);
  }
}

export async function toggleGlobalReaction(params: {
  messageId: string;
  emoji: string;
  playerId: string;
}): Promise<void> {
  const ref = doc(db, 'globalChat', params.messageId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const data = snap.data() as ChatMessageDoc;
      const reactions = { ...(data.reactions || {}) };
      const currentList = Array.isArray(reactions[params.emoji])
        ? [...reactions[params.emoji]]
        : [];
      const idx = currentList.indexOf(params.playerId);
      if (idx >= 0) {
        currentList.splice(idx, 1);
      } else {
        currentList.push(params.playerId);
      }
      if (currentList.length === 0) {
        delete reactions[params.emoji];
      } else {
        reactions[params.emoji] = currentList.slice(0, 50);
      }
      tx.update(ref, { reactions });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `globalChat/${params.messageId}`);
  }
}
