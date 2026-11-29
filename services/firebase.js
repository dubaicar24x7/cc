import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';

const envDatabaseUrl = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL?.trim();
const envProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();

const resolvedProjectId = envProjectId || 'career-counselor-build-fallback';
const resolvedDatabaseUrl =
  envDatabaseUrl && envDatabaseUrl.startsWith('http')
    ? envDatabaseUrl
    : `https://${resolvedProjectId}-default-rtdb.firebaseio.com`;

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() || 'AIzaSyBuildFallbackKey1234567890',
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ||
    `${resolvedProjectId}.firebaseapp.com`,
  databaseURL: resolvedDatabaseUrl,
  projectId: resolvedProjectId,
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ||
    `${resolvedProjectId}.appspot.com`,
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() || '123456789012',
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim() || '1:123456789012:web:buildfallback',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const isFirebaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
);

export const db = getDatabase(app, resolvedDatabaseUrl);
export const auth = getAuth(app);
export default app;