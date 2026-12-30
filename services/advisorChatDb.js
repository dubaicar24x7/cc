// services/advisorChatDb.js
import { onValue, push, ref, remove, set, update } from 'firebase/database';
import { db } from '@/services/firebase';

const mapByCreatedAt = (obj) =>
  obj
    ? Object.entries(obj)
        .map(([id, val]) => ({ id, ...val }))
        .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
    : [];

const normEmail = (v) => String(v || '').trim().toLowerCase();

export function subscribeStudentChat(userId, callback) {
  if (!db || !userId) {
    callback([]);
    return () => {};
  }
  return onValue(ref(db, `advisorChats/${userId}/messages`), (snap) => {
    callback(snap.exists() ? mapByCreatedAt(snap.val()) : []);
  });
}

export function subscribeAllChatThreads(callback) {
  if (!db) {
    callback([]);
    return () => {};
  }
  return onValue(ref(db, 'advisorChats'), (snap) => {
    if (!snap.exists()) {
      callback([]);
      return;
    }
    const threads = Object.entries(snap.val())
      .map(([userId, val]) => {
        const messages = mapByCreatedAt(val?.messages);
        const meta = val?.meta || {};
        return {
          userId,
          studentName: meta.studentName || 'Student',
          studentEmail: meta.studentEmail || '',
          studentPhone: meta.studentPhone || '',
          assignedTo: normEmail(meta.assignedTo || ''),
          assignedToName: meta.assignedToName || '',
          lastMessage: meta.lastMessage || messages[messages.length - 1]?.text || '',
          updatedAt: meta.updatedAt || 0,
          unreadByAdmin: Number(meta.unreadByAdmin) || 0,
          unreadByFreelancer: Number(meta.unreadByFreelancer) || 0,
          unreadByStudent: Number(meta.unreadByStudent) || 0,
          messages,
        };
      })
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    callback(threads);
  });
}

/**
 * Freelancer ke liye sirf unhi students ki chats subscribe karta hai
 * jo `assignedStudentIds` mein hain ya jinke `meta.assignedTo` mein freelancer ka email match ho.
 */
export function subscribeFreelancerChatThreads(
  freelancerEmail,
  callback,
  assignedStudentIds = []
) {
  const email = normEmail(freelancerEmail);
  if (!db || !email) {
    callback([]);
    return () => {};
  }

  const idSet = new Set((assignedStudentIds || []).filter(Boolean));

  return subscribeAllChatThreads((threads) => {
    const filtered = threads.filter((t) => {
      const assignedMatch = t.assignedTo && t.assignedTo === email;
      const idMatch = idSet.has(t.userId);
      return assignedMatch || idMatch;
    });
    callback(filtered);
  });
}

export async function syncChatAssignmentMeta(userId, assignedToEmail, assignedToName = '') {
  if (!db || !userId) return;
  await update(ref(db, `advisorChats/${userId}/meta`), {
    assignedTo: normEmail(assignedToEmail),
    assignedToName: assignedToName || '',
  }).catch(() => {});
}

export async function sendChatMessage({
  userId,
  senderRole, // 'student' | 'superadmin' | 'admin' | 'freelancer'
  senderName,
  senderEmail = '',
  text,
  studentMeta = {},
}) {
  const cleanText = text?.trim();
  if (!db || !userId || !cleanText) return;
  const now = Date.now();
  const isStudent = senderRole === 'student';
  const isFreelancer = senderRole === 'freelancer';
  const isAdmin = senderRole === 'superadmin' || senderRole === 'admin';

  await Promise.all([
    set(push(ref(db, `advisorChats/${userId}/messages`)), {
      senderRole,
      senderName:
        senderName ||
        (isStudent
          ? 'Student'
          : isFreelancer
          ? 'Freelancer'
          : isAdmin
          ? 'SuperAdmin'
          : 'Advisor'),
      senderEmail: normEmail(senderEmail),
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
      ...(studentMeta.assignedTo && { assignedTo: normEmail(studentMeta.assignedTo) }),
      ...(studentMeta.assignedToName && { assignedToName: studentMeta.assignedToName }),
      unreadByAdmin: isStudent ? 1 : 0,
      unreadByFreelancer: isStudent ? 1 : isFreelancer ? 0 : 1,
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
  const field =
    readerRole === 'superadmin' || readerRole === 'admin'
      ? 'unreadByAdmin'
      : readerRole === 'freelancer'
      ? 'unreadByFreelancer'
      : 'unreadByStudent';

  await update(ref(db, `advisorChats/${userId}/meta`), {
    [field]: 0,
  });
}