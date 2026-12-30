import { ref, set, update, remove, onValue } from 'firebase/database';
import { db } from './firebase';
import { normalizeEmail } from './authService';

const toEmailKey = (email = '') => normalizeEmail(email);

export function subscribeFreelancers(cb) {
  if (!db) return () => {};
  return onValue(ref(db, 'freelancers'), (snap) => {
    const val = snap.exists() ? snap.val() : {};
    const list = Object.entries(val).map(([id, v]) => ({ id, ...(v || {}) }));
    cb(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
  });
}

export function subscribeFreelancerByEmail(email, cb) {
  const key = toEmailKey(email);
  if (!db || !key) return () => {};
  return onValue(ref(db, `freelancers/${key}`), (snap) => {
    cb(snap.exists() ? { id: key, ...(snap.val() || {}) } : null);
  });
}

export async function saveFreelancer({ name, email, phone, uid = '' }) {
  if (!db) throw new Error('Database not connected');
  const cleanEmail = String(email || '').trim().toLowerCase();
  const key = toEmailKey(cleanEmail);
  if (!key) throw new Error('Valid email is required');
  const now = Date.now();

  await set(ref(db, `freelancers/${key}`), {
    ...(uid ? { uid } : {}),
    name: String(name || '').trim(),
    email: cleanEmail,
    phone: String(phone || '').trim(),
    active: true,
    joined: true,
    createdAt: now,
    updatedAt: now,
  });
}

export async function toggleFreelancerActive(id, active) {
  if (!db) throw new Error('Database not connected');
  await update(ref(db, `freelancers/${id}`), {
    active: Boolean(active),
    updatedAt: Date.now(),
  });
}

export async function removeFreelancer(id) {
  if (!db) throw new Error('Database not connected');
  await remove(ref(db, `freelancers/${id}`));
}