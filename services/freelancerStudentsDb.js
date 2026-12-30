import { ref, push, set, update, remove, onValue } from 'firebase/database';
import { db } from './firebase';
import { normalizeEmail } from './authService';

export const STUDENT_STATUSES = [
  'Pending',
  'Documents Submitted',
  'Verified',
  'Enrolled',
];

export const DOC_TYPES = [
  '10th Marksheet',
  '12th Marksheet',
  'Transfer Certificate',
  'ID Proof',
  'Photo',
];

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '';

export function normalizeDocuments(rawDocs) {
  if (Array.isArray(rawDocs)) return rawDocs.filter(Boolean);
  if (rawDocs && typeof rawDocs === 'object') return Object.values(rawDocs).filter(Boolean);
  return [];
}

export function subscribeFreelancerStudents(uid, cb) {
  if (!db || !uid) return () => {};
  return onValue(ref(db, `freelancerStudents/${uid}`), (snap) => {
    const raw = snap.exists() ? snap.val() : {};
    const list = Object.entries(raw)
      .map(([id, v]) => ({
        id,
        ...(v || {}),
        documents: normalizeDocuments(v?.documents),
      }))
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    cb(list);
  });
}

export function createStudentRecord(uid, email, form) {
  if (!db || !uid) throw new Error('Database connection unavailable.');
  const now = Date.now();
  const studentRef = push(ref(db, `freelancerStudents/${uid}`));

  return set(studentRef, {
    name: String(form.name || '').trim(),
    email: String(form.email || '').trim().toLowerCase(),
    emailKey: normalizeEmail(form.email || ''),
    phone: String(form.phone || '').trim(),
    course: String(form.course || '').trim(),
    college: String(form.college || '').trim(),
    status: form.status || 'Pending',
    notes: String(form.notes || '').trim(),
    freelancerUid: uid,
    freelancerEmail: String(email || '').trim().toLowerCase(),
    documents: [],
    createdAt: now,
    updatedAt: now,
  }).then(() => studentRef.key);
}

export function updateStudentRecord(uid, studentId, form) {
  if (!db || !uid || !studentId) throw new Error('Invalid student reference.');
  return update(ref(db, `freelancerStudents/${uid}/${studentId}`), {
    name: String(form.name || '').trim(),
    email: String(form.email || '').trim().toLowerCase(),
    emailKey: normalizeEmail(form.email || ''),
    phone: String(form.phone || '').trim(),
    course: String(form.course || '').trim(),
    college: String(form.college || '').trim(),
    status: form.status || 'Pending',
    notes: String(form.notes || '').trim(),
    updatedAt: Date.now(),
  });
}

export function deleteStudentRecord(uid, studentId) {
  if (!db || !uid || !studentId) throw new Error('Invalid student reference.');
  return remove(ref(db, `freelancerStudents/${uid}/${studentId}`));
}

export async function uploadStudentDocument(file, studentId, docType) {
  if (!file) throw new Error('Please choose a file first.');
  const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  if (CLOUD_NAME && UPLOAD_PRESET) {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', UPLOAD_PRESET);
    fd.append('folder', `careercounselor/freelancer-students/${studentId}`);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`, {
      method: 'POST',
      body: fd,
    });
    if (!res.ok) throw new Error('Cloudinary upload failed.');
    const data = await res.json();

    return {
      id,
      docType,
      fileName: file.name,
      url: data.secure_url,
      size: file.size,
      uploadedAt: Date.now(),
    };
  }

  const url = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read local file.'));
    reader.readAsDataURL(file);
  });

  return {
    id,
    docType,
    fileName: file.name,
    url,
    size: file.size,
    uploadedAt: Date.now(),
  };
}

export function saveStudentDocuments(uid, studentId, documents) {
  if (!db || !uid || !studentId) throw new Error('Invalid student reference.');
  return update(ref(db, `freelancerStudents/${uid}/${studentId}`), {
    documents,
    updatedAt: Date.now(),
  });
}