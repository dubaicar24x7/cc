import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { ref, set, get, update } from 'firebase/database';
import { auth, db } from './firebase';

const SUPER_ADMINS = ['hridesh027@gmail.com', 'carreecaousel24x7@gmail.com'];

export const normalizeEmail = (email = '') =>
  String(email).trim().toLowerCase().replace(/[.#$[\]]/g, '_');

const toCommaKey = (email = '') =>
  String(email).trim().toLowerCase().replace(/\./g, ',');

async function checkRoleNode(node, email) {
  if (!db) return false;
  const keys = [...new Set([normalizeEmail(email), toCommaKey(email)].filter(Boolean))];
  for (const key of keys) {
    try {
      const snap = await get(ref(db, `${node}/${key}`));
      if (snap.exists() && snap.val()?.active !== false) return true;
    } catch {
      // ignore missing/denied key format and check next
    }
  }
  return false;
}

export async function resolveRole(email) {
  const clean = String(email || '').trim().toLowerCase();
  if (!clean) return { role: 'student', reason: 'empty_email' };
  if (SUPER_ADMINS.includes(clean)) {
    return { role: 'superadmin', reason: 'superadmin_allowlist' };
  }
  if (await checkRoleNode('freelancers', clean)) {
    return { role: 'freelancer', reason: 'freelancers_node' };
  }
  if (await checkRoleNode('counselors', clean)) {
    return { role: 'counselor', reason: 'counselors_node' };
  }
  return { role: 'student', reason: 'default_student' };
}

export async function signupUser({ name, email, password, phone, role = 'student' }) {
  const clean = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  const cred = await createUserWithEmailAndPassword(auth, clean, password);
  await updateProfile(cred.user, { displayName: cleanName });

  const resolved = await resolveRole(clean);
  const canSelfFreelancer = resolved.role === 'student' && role === 'freelancer';
  const finalRole = canSelfFreelancer ? 'freelancer' : resolved.role;
  const roleSource = canSelfFreelancer ? 'freelancer_signup' : resolved.reason;

  const now = Date.now();
  const profile = {
    uid: cred.user.uid,
    name: cleanName,
    email: clean,
    phone: phone || '',
    role: finalRole,
    roleSource,
    createdAt: now,
    updatedAt: now,
  };

  if (db) {
    await set(ref(db, `users/${cred.user.uid}`), profile);

    if (finalRole === 'freelancer') {
      await set(ref(db, `freelancers/${normalizeEmail(clean)}`), {
        uid: cred.user.uid,
        name: cleanName,
        email: clean,
        phone: phone || '',
        active: true,
        joined: true,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  return profile;
}

export async function loginUser({ email, password }) {
  const clean = String(email || '').trim().toLowerCase();
  const cred = await signInWithEmailAndPassword(auth, clean, password);
  const { role, reason: roleSource } = await resolveRole(clean);
  const now = Date.now();

  if (db) {
    try {
      const userRef = ref(db, `users/${cred.user.uid}`);
      const snap = await get(userRef);

      if (snap.exists()) {
        const data = snap.val();
        if (data.role !== role || data.roleSource !== roleSource) {
          await update(userRef, { role, roleSource, updatedAt: now });
        }
        return { ...data, role, roleSource };
      }

      const fresh = {
        uid: cred.user.uid,
        name: cred.user.displayName || clean.split('@')[0],
        email: cred.user.email || clean,
        phone: cred.user.phoneNumber || '',
        role,
        roleSource,
        createdAt: now,
        updatedAt: now,
      };
      await set(userRef, fresh);
      return fresh;
    } catch {
      // fallback to auth user below
    }
  }

  return {
    uid: cred.user.uid,
    name: cred.user.displayName || clean.split('@')[0],
    email: clean,
    role,
    roleSource,
  };
}

export const logoutUser = () => (auth ? signOut(auth) : Promise.resolve());