import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { ref, set, get, update } from 'firebase/database';
import { auth, db } from './firebase';

const ADMIN_EMAILS = [
  'hridesh027@gmail.com',
  'carreecaousel24x7@gmail.com',
];

function withTimeout(promise, ms = 5000) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Database request timed out')), ms)
    ),
  ]);
}

export function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase().replace(/\./g, ',');
}

async function resolveRole(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (ADMIN_EMAILS.includes(cleanEmail)) return 'admin';

  if (db) {
    try {
      const snap = await withTimeout(
        get(ref(db, `counselors/${normalizeEmail(cleanEmail)}`)),
        4000
      );
      if (snap.exists() && snap.val()?.active !== false) {
        return 'counselor';
      }
    } catch {
      // Fallback to user
    }
  }
  return 'user';
}

export async function signupUser({ name, email, password, phone }) {
  const cleanEmail = email.trim().toLowerCase();
  const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  await updateProfile(cred.user, { displayName: name });

  const role = await resolveRole(cleanEmail);

  const profileData = {
    uid: cred.user.uid,
    name,
    email: cleanEmail,
    phone: phone || '',
    role,
    createdAt: Date.now(),
  };

  if (db) {
    try {
      await withTimeout(set(ref(db, `users/${cred.user.uid}`), profileData), 5000);
      if (role === 'counselor') {
        await update(ref(db, `counselors/${normalizeEmail(cleanEmail)}`), {
          uid: cred.user.uid,
          joined: true,
        });
      }
    } catch {
      // Fallback if DB is slow
    }
  }

  return profileData;
}

export async function loginUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
  const role = await resolveRole(cleanEmail);

  if (db) {
    try {
      const snap = await withTimeout(get(ref(db, `users/${cred.user.uid}`)), 4000);
      if (snap.exists()) {
        const data = snap.val();
        if (data.role !== role) {
          const updated = { ...data, role };
          await update(ref(db, `users/${cred.user.uid}`), { role });
          return updated;
        }
        return data;
      }
    } catch {
      // Fallback
    }
  }

  return {
    uid: cred.user.uid,
    name: cred.user.displayName || cleanEmail.split('@')[0],
    email: cred.user.email,
    role,
  };
}

export async function logoutUser() {
  if (auth) {
    await signOut(auth);
  }
}