import { ref, push, get, set, update, remove, onValue } from 'firebase/database';
import { db } from './firebase';

const TTL = 60_000;
const cache = { colleges: null, leads: null };

function readCache(key) {
  const hit = cache[key];
  if (hit && Date.now() - hit.t < TTL) return hit.d;
  if (typeof window === 'undefined') return null;
  try {
    const raw = JSON.parse(sessionStorage.getItem(`cc_${key}`) || 'null');
    if (raw && Date.now() - raw.t < TTL) {
      cache[key] = raw;
      return raw.d;
    }
  } catch {}
  return null;
}

function writeCache(key, d) {
  const entry = { d, t: Date.now() };
  cache[key] = entry;
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(`cc_${key}`, JSON.stringify(entry));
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

const mapColleges = (snap) =>
  snap?.exists()
    ? sortDesc(Object.entries(snap.val()).map(([id, v]) => ({ id, ...v })))
    : [];

const mapLeads = (snap) =>
  snap?.exists()
    ? sortDesc(Object.entries(snap.val()).map(([id, v]) => ({ id, ...v })))
    : [];

export function getCachedColleges() {
  return readCache('colleges') || [];
}

export function getCachedLeads() {
  return readCache('leads') || [];
}

export function subscribeColleges(cb) {
  const cached = readCache('colleges');
  if (cached) cb(cached);
  if (!db) return () => {};
  return onValue(ref(db, 'colleges'), (snap) => {
    const list = mapColleges(snap);
    writeCache('colleges', list);
    cb(list);
  });
}

export function subscribeLeads(cb) {
  const cached = readCache('leads');
  if (cached) cb(cached);
  if (!db) return () => {};
  return onValue(ref(db, 'leads'), (snap) => {
    const list = mapLeads(snap);
    writeCache('leads', list);
    cb(list);
  });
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
    const all = mapLeads(snap);
    matchedLeads = all.filter((l) => {
      const sameUid = uid && l.userId === uid;
      const sameEmail = cleanEmail && String(l.email || '').trim().toLowerCase() === cleanEmail;
      return sameUid || sameEmail;
    });
    emit();
  });

  return () => {
    unsubUserApps();
    unsubLeads();
  };
}

export async function getCollegesFromDb() {
  const cached = readCache('colleges');
  if (cached) return cached;
  if (!db) return [];
  const list = mapColleges(await get(ref(db, 'colleges')));
  writeCache('colleges', list);
  return list;
}

export async function addCollegeToDb(college) {
  if (!db) throw new Error('Database not connected');
  const node = push(ref(db, 'colleges'));
  const slug = slugifyCollege(college.slug || college.name || node.key) || node.key;
  const data = {
    ...college,
    slug,
    minScore: Number(college.minScore) || 50,
    createdAt: Date.now(),
  };
  await set(node, data);
  writeCache('colleges', [{ id: node.key, ...data }, ...getCachedColleges()]);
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
  writeCache(
    'colleges',
    getCachedColleges().map((c) => (c.id === id ? { ...c, ...clean } : c))
  );
}

export async function deleteCollegeFromDb(id) {
  if (!db) throw new Error('Database not connected');
  await remove(ref(db, `colleges/${id}`));
  writeCache(
    'colleges',
    getCachedColleges().filter((c) => c.id !== id)
  );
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
  writeCache('leads', [{ id: node.key, ...data }, ...getCachedLeads()]);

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
  const cached = readCache('leads');
  if (cached) return cached;
  if (!db) return [];
  const list = mapLeads(await get(ref(db, 'leads')));
  writeCache('leads', list);
  return list;
}

export async function updateLeadStatusInDb(id, status) {
  if (!db) throw new Error('Database not connected');
  await update(ref(db, `leads/${id}`), { status, updatedAt: Date.now() });
  writeCache(
    'leads',
    getCachedLeads().map((l) => (l.id === id ? { ...l, status } : l))
  );
}

export async function deleteLeadFromDb(id) {
  if (!db) throw new Error('Database not connected');
  await remove(ref(db, `leads/${id}`));
  writeCache(
    'leads',
    getCachedLeads().filter((l) => l.id !== id)
  );
}