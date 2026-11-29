import { ref, push, get, set, remove } from 'firebase/database';
import { db } from './firebase';

export async function getCollegesFromDb() {
  const snapshot = await get(ref(db, 'colleges'));
  if (!snapshot.exists()) return [];

  const raw = snapshot.val();
  return Object.entries(raw).map(([id, item]) => ({
    id,
    ...item,
  }));
}

export async function addCollegeToDb(college) {
  const newRef = push(ref(db, 'colleges'));
  await set(newRef, {
    ...college,
    minScore: Number(college.minScore) || 50,
    createdAt: Date.now(),
  });
  return newRef.key;
}

export async function deleteCollegeFromDb(id) {
  await remove(ref(db, `colleges/${id}`));
}

export async function submitAdmissionLead(lead) {
  const leadRef = push(ref(db, 'leads'));
  await set(leadRef, {
    ...lead,
    status: 'New Inquiry',
    createdAt: Date.now(),
  });
  return leadRef.key;
}

export async function getLeadsFromDb() {
  const snapshot = await get(ref(db, 'leads'));
  if (!snapshot.exists()) return [];

  const raw = snapshot.val();
  return Object.entries(raw)
    .map(([id, item]) => ({ id, ...item }))
    .sort((a, b) => b.createdAt - a.createdAt);
}