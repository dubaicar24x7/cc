// services\authService.js
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { ref, set, get } from 'firebase/database';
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

export async function signupUser({ name, email, password, phone }) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });

  const role = ADMIN_EMAILS.includes(email.toLowerCase()) ? 'admin' : 'user';

  const profileData = {
    uid: cred.user.uid,
    name,
    email,
    phone: phone || '',
    role,
    createdAt: Date.now(),
  };

  if (db) {
    try {
      await withTimeout(set(ref(db, `users/${cred.user.uid}`), profileData), 5000);
    } catch {
      // Fallback if DB is slow
    }
  }

  return profileData;
}

export async function loginUser({ email, password }) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const isAdminEmail = ADMIN_EMAILS.includes(email.toLowerCase());

  if (db) {
    try {
      const snap = await withTimeout(get(ref(db, `users/${cred.user.uid}`)), 4000);
      if (snap.exists()) {
        const data = snap.val();
        if (isAdminEmail && data.role !== 'admin') {
          const updated = { ...data, role: 'admin' };
          await set(ref(db, `users/${cred.user.uid}`), updated);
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
    name: cred.user.displayName || email.split('@')[0],
    email: cred.user.email,
    role: isAdminEmail ? 'admin' : 'user',
  };
}

export async function logoutUser() {
  if (auth) {
    await signOut(auth);
  }
}