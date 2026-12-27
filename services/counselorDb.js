import { ref, set, update, remove, onValue } from 'firebase/database';
import { db } from './firebase';
import { normalizeEmail } from './authService';
import {
  assignRequestToCounselor,
  syncCounselorResponse,
} from './counselingSyncDb';

export function subscribeCounselors(cb) {
  if (!db) return () => {};
  return onValue(ref(db, 'counselors'), (snap) => {
    const val = snap.exists() ? snap.val() : {};
    const list = Object.entries(val).map(([id, v]) => ({ id, ...v }));
    cb(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
  });
}

export async function saveCounselor({ name, email, phone }) {
  if (!db) throw new Error('Database not connected');
  const cleanEmail = String(email || '').trim().toLowerCase();
  const key = normalizeEmail(cleanEmail);
  await set(ref(db, `counselors/${key}`), {
    name: String(name || '').trim(),
    email: cleanEmail,
    phone: String(phone || '').trim(),
    active: true,
    createdAt: Date.now(),
  });
}

export async function toggleCounselorActive(id, active) {
  if (!db) throw new Error('Database not connected');
  await update(ref(db, `counselors/${id}`), { active: Boolean(active) });
}

export async function removeCounselor(id) {
  if (!db) throw new Error('Database not connected');
  await remove(ref(db, `counselors/${id}`));
}

export async function assignLeadToCounselor(leadId, counselor) {
  return assignRequestToCounselor({ id: leadId }, counselor);
}

export async function updateLeadResponse(leadId, { status, remark }) {
  return syncCounselorResponse({ id: leadId }, { status, remark, confirm: false });
}

export async function confirmStudentAdmission(
  dbPath,
  { collegeName, remark, counselorEmail, counselorName }
) {
  const id = dbPath?.startsWith('inquiries/')
    ? dbPath.replace('inquiries/', '')
    : dbPath?.startsWith('leads/')
    ? dbPath.replace('leads/', '')
    : '';
  return syncCounselorResponse(
    { id, dbPath },
    { status: 'Admission Done', collegeName, remark, confirm: true, counselorEmail, counselorName }
  );
}