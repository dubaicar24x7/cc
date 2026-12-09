// services\firebase.js
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';

const rawDatabaseUrl = (process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || '').trim();
const normalizedDatabaseUrl = rawDatabaseUrl.replace(/\/+$/, '');

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: normalizedDatabaseUrl,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const hasRequiredFirebaseConfig = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.databaseURL
);

let app = null;
let db = null;
let auth = null;

if (hasRequiredFirebaseConfig) {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  db = getDatabase(app, firebaseConfig.databaseURL);
  auth = getAuth(app);
} else if (typeof window !== 'undefined') {
  console.warn(
    'Firebase config incomplete: check NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_PROJECT_ID, and NEXT_PUBLIC_FIREBASE_DATABASE_URL.'
  );
}

export { app, db, auth };