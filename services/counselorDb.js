import { ref, set, update, remove, onValue } from 'firebase/database';
import { db } from './firebase';
import { normalizeEmail } from './authService';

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
  if (!db) throw new Error('Database not connected');
  const payload = {
    assignedTo: counselor.email,
    assignedToName: counselor.name,
    assignedAt: Date.now(),
  };
  await update(ref(db, `leads/${leadId}`), payload);
  await update(ref(db, `inquiries/${leadId}`), payload).catch(() => {});
}

export async function assignStudentToCounselor(uid, counselor) {
  if (!db) throw new Error('Database not connected');
  await update(ref(db, `users/${uid}`), {
    assignedTo: counselor.email,
    assignedToName: counselor.name,
    assignedAt: Date.now(),
  });
}

export async function updateLeadResponse(leadId, { status, remark }) {
  if (!db) throw new Error('Database not connected');
  const payload = {
    status,
    counselorRemark: String(remark || '').trim(),
    respondedAt: Date.now(),
  };
  await update(ref(db, `leads/${leadId}`), payload);
  await update(ref(db, `inquiries/${leadId}`), payload).catch(() => {});
}

export async function confirmStudentAdmission(
  dbPath,
  { collegeName, remark, counselorEmail, counselorName }
) {
  if (!db || !dbPath) throw new Error('Database not connected');
  const payload = {
    status: 'Admission Done',
    admissionCompleted: true,
    confirmedCollege: String(collegeName || '').trim(),
    counselorRemark: String(remark || '').trim(),
    confirmedBy: counselorEmail || '',
    confirmedByName: counselorName || '',
    confirmedAt: Date.now(),
    respondedAt: Date.now(),
  };
  await update(ref(db, dbPath), payload);

  if (dbPath.startsWith('inquiries/')) {
    const id = dbPath.replace('inquiries/', '');
    await update(ref(db, `leads/${id}`), payload).catch(() => {});
  } else if (dbPath.startsWith('leads/')) {
    const id = dbPath.replace('leads/', '');
    await update(ref(db, `inquiries/${id}`), payload).catch(() => {});
  }
}