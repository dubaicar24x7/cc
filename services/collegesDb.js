import { ref, push, get, set, remove } from 'firebase/database';
import { db, isFirebaseConfigured } from './firebase';
import { normalizeCollegeItem, resolveCollegesList } from '@/data/collegesData';

export async function getCollegesFromDb() {
  if (!isFirebaseConfigured) {
    return [];
  }

  try {
    const snapshot = await get(ref(db, 'colleges'));
    if (!snapshot.exists()) {
      return [];
    }

    const raw = snapshot.val();
    const entries = Array.isArray(raw)
      ? raw
          .map((item, idx) => (item ? { id: item.id || String(idx), ...item } : null))
          .filter(Boolean)
      : raw && typeof raw === 'object'
        ? Object.entries(raw).map(([id, item]) => ({
            ...(item && typeof item === 'object' ? item : {}),
            id,
          }))
        : [];

    return resolveCollegesList(entries);
  } catch {
    return [];
  }
}

export async function addCollegeToDb(college) {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured yet.');
  }

  const normalized = normalizeCollegeItem(college, 0);
  const newRef = push(ref(db, 'colleges'));

  await set(newRef, {
    ...college,
    id: college?.id || newRef.key,
    rank: Number(college?.rank) || 99,
    minScore: Number(college?.minScore) || 50,
    feesNum: Number.isFinite(Number(college?.feesNum))
      ? Number(college.feesNum)
      : normalized.feesNum,
    pkgNum: Number.isFinite(Number(college?.pkgNum))
      ? Number(college.pkgNum)
      : normalized.pkgNum,
    createdAt: Date.now(),
  });

  return newRef.key;
}

export async function deleteCollegeFromDb(id) {
  if (!isFirebaseConfigured || !id) {
    return;
  }

  await remove(ref(db, `colleges/${id}`));
}

export async function submitAdmissionLead(lead) {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured yet.');
  }

  const leadRef = push(ref(db, 'leads'));
  await set(leadRef, {
    ...lead,
    status: 'New Inquiry',
    createdAt: Date.now(),
  });

  return leadRef.key;
}

export async function getLeadsFromDb() {
  if (!isFirebaseConfigured) {
    return [];
  }

  try {
    const snapshot = await get(ref(db, 'leads'));
    if (!snapshot.exists()) {
      return [];
    }

    const raw = snapshot.val();
    if (!raw || typeof raw !== 'object') {
      return [];
    }

    return Object.entries(raw)
      .map(([id, item]) => ({
        ...(item && typeof item === 'object' ? item : {}),
        id,
        createdAt: Number(item?.createdAt) || 0,
      }))
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}