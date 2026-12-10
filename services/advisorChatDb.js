import { onValue, push, ref, remove, set, update } from 'firebase/database';
import { db } from '@/services/firebase';

const mapByCreatedAt = (obj) =>
  obj
    ? Object.entries(obj)
        .map(([id, val]) => ({ id, ...val }))
        .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
    : [];

export function subscribeStudentChat(userId, callback) {
  if (!db || !userId) return callback([]), () => {};
  return onValue(ref(db, `advisorChats/${userId}/messages`), (snap) => {
    callback(snap.exists() ? mapByCreatedAt(snap.val()) : []);
  });
}

export function subscribeAllChatThreads(callback) {
  if (!db) return callback([]), () => {};
  return onValue(ref(db, 'advisorChats'), (snap) => {
    if (!snap.exists()) return callback([]);
    const threads = Object.entries(snap.val())
      .map(([userId, val]) => {
        const messages = mapByCreatedAt(val?.messages);
        const meta = val?.meta || {};
        return {
          userId,
          studentName: meta.studentName || 'Student',
          studentEmail: meta.studentEmail || '',
          studentPhone: meta.studentPhone || '',
          lastMessage: meta.lastMessage || messages[messages.length - 1]?.text || '',
          updatedAt: meta.updatedAt || 0,
          unreadByAdmin: Number(meta.unreadByAdmin) || 0,
          unreadByStudent: Number(meta.unreadByStudent) || 0,
          messages,
        };
      })
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    callback(threads);
  });
}

export async function sendChatMessage({ userId, senderRole, senderName, text, studentMeta = {} }) {
  const cleanText = text?.trim();
  if (!db || !userId || !cleanText) return;
  const now = Date.now();
  const isStudent = senderRole === 'student';

  await Promise.all([
    set(push(ref(db, `advisorChats/${userId}/messages`)), {
      senderRole,
      senderName: senderName || (isStudent ? 'Student' : 'Advisor'),
      text: cleanText,
      createdAt: now,
      edited: false,
    }),
    update(ref(db, `advisorChats/${userId}/meta`), {
      lastMessage: cleanText,
      updatedAt: now,
      ...(studentMeta.studentName && { studentName: studentMeta.studentName }),
      ...(studentMeta.studentEmail && { studentEmail: studentMeta.studentEmail }),
      ...(studentMeta.studentPhone && { studentPhone: studentMeta.studentPhone }),
      unreadByAdmin: isStudent ? 1 : 0,
      unreadByStudent: isStudent ? 0 : 1,
    }),
  ]);
}

export async function editChatMessage(userId, messageId, newText) {
  const clean = newText?.trim();
  if (!db || !userId || !messageId || !clean) return;
  await update(ref(db, `advisorChats/${userId}/messages/${messageId}`), {
    text: clean,
    edited: true,
    updatedAt: Date.now(),
  });
}

export async function deleteChatMessage(userId, messageId) {
  if (!db || !userId || !messageId) return;
  await remove(ref(db, `advisorChats/${userId}/messages/${messageId}`));
}

export async function clearChatThread(userId) {
  if (!db || !userId) return;
  await remove(ref(db, `advisorChats/${userId}`));
}

export async function clearAllChatThreads() {
  if (!db) return;
  await remove(ref(db, 'advisorChats'));
}

export async function markThreadRead(userId, readerRole) {
  if (!db || !userId) return;
  await update(ref(db, `advisorChats/${userId}/meta`), {
    [readerRole === 'admin' ? 'unreadByAdmin' : 'unreadByStudent']: 0,
  });
}