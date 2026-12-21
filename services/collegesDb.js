import { ref, push, get, set, update, remove, onValue } from 'firebase/database';
import { db, auth } from './firebase';

const CACHE_KEY = 'cc_colleges';
let memColleges = null;

function readCollegesCache() {
  if (memColleges) return memColleges;
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (Array.isArray(raw)) {
      memColleges = raw;
      return raw;
    }
  } catch {}
  return [];
}

function writeCollegesCache(list) {
  memColleges = list;
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(list));
  } catch {}
}

export function slugifyCollege(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const sortDesc = (arr) => arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

const mapList = (snap) =>
  snap?.exists()
    ? sortDesc(Object.entries(snap.val()).map(([id, v]) => ({ id, ...v })))
    : [];

export function getCachedColleges() {
  return readCollegesCache();
}

export function getCachedLeads() {
  return [];
}

export function subscribeColleges(cb) {
  const cached = readCollegesCache();
  if (cached.length > 0) cb(cached);
  if (!db) return () => {};
  return onValue(ref(db, 'colleges'), (snap) => {
    const list = mapList(snap);
    writeCollegesCache(list);
    cb(list);
  });
}

export function subscribeLeads(cb) {
  if (!db) return () => {};
  return onValue(ref(db, 'leads'), (snap) => cb(mapList(snap)));
}

export function subscribeStudentApplications(uid, email, cb) {
  if (!db || (!uid && !email)) {
    cb([]);
    return () => {};
  }

  const cleanEmail = String(email || '').trim().toLowerCase();
  let userApps = [];
  let matchedLeads = [];

  const emit = () => {
    const merged = [...userApps, ...matchedLeads];
    const unique = Array.from(new Map(merged.map((item) => [item.id, item])).values());
    cb(sortDesc(unique));
  };

  const unsubUserApps = uid
    ? onValue(ref(db, `users/${uid}/applications`), (snap) => {
        userApps = snap?.exists()
          ? Object.entries(snap.val()).map(([id, v]) => ({ id, ...v }))
          : [];
        emit();
      })
    : () => {};

  const unsubLeads = onValue(ref(db, 'leads'), (snap) => {
    matchedLeads = mapList(snap).filter(
      (l) =>
        (uid && l.userId === uid) ||
        (cleanEmail && String(l.email || '').trim().toLowerCase() === cleanEmail)
    );
    emit();
  });

  return () => {
    unsubUserApps();
    unsubLeads();
  };
}

export async function getCollegesFromDb() {
  const cached = readCollegesCache();
  if (cached.length > 0) return cached;
  if (!db) return [];
  const list = mapList(await get(ref(db, 'colleges')));
  writeCollegesCache(list);
  return list;
}

export async function addCollegeToDb(college) {
  if (!db) throw new Error('Database not connected');
  const node = push(ref(db, 'colleges'));
  const slug = slugifyCollege(college.slug || college.name || node.key) || node.key;
  const data = {
    ...college,
    slug,
    hidden: Boolean(college.hidden),
    minScore: Number(college.minScore) || 50,
    createdAt: Date.now(),
  };
  await set(node, data);
  writeCollegesCache([{ id: node.key, ...data }, ...readCollegesCache()]);
  return node.key;
}

export async function updateCollegeInDb(id, patch) {
  if (!db) throw new Error('Database not connected');
  const clean = {
    ...patch,
    ...(patch.name || patch.slug
      ? { slug: slugifyCollege(patch.slug || patch.name || id) || id }
      : {}),
    ...(patch.minScore !== undefined ? { minScore: Number(patch.minScore) || 50 } : {}),
    updatedAt: Date.now(),
  };
  await update(ref(db, `colleges/${id}`), clean);
  writeCollegesCache(
    readCollegesCache().map((c) => (c.id === id ? { ...c, ...clean } : c))
  );
}

export async function deleteCollegeFromDb(id) {
  if (!db) throw new Error('Database not connected');
  await remove(ref(db, `colleges/${id}`));
  writeCollegesCache(readCollegesCache().filter((c) => c.id !== id));
}

export async function submitAdmissionLead(lead) {
  if (!db) throw new Error('Database not connected');
  const now = Date.now();
  const node = push(ref(db, 'leads'));
  const data = {
    ...lead,
    userId: lead.userId || auth?.currentUser?.uid || null,
    status: 'New Inquiry',
    createdAt: now,
  };
  await set(node, data);

  if (data.userId) {
    await update(ref(db, `users/${data.userId}`), {
      counsellingBooked: true,
      counsellingLabel: data.stream || 'Counseling Booked',
      updatedAt: now,
    });
  }
  return node.key;
}

export async function getLeadsFromDb() {
  if (!db) return [];
  return mapList(await get(ref(db, 'leads')));
}

export async function updateLeadStatusInDb(id, status) {
  if (!db) throw new Error('Database not connected');
  await update(ref(db, `leads/${id}`), { status, updatedAt: Date.now() });
}

export async function deleteLeadFromDb(id) {
  if (!db) throw new Error('Database not connected');
  await remove(ref(db, `leads/${id}`));
}