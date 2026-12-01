/**
 * Firebase Configuration & Initialization
 * Client-side Firebase setup for Video Editor Platform
 * (Storage removed - using Google Drive instead)
 */

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, type Auth } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, type Firestore } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator, type Functions } from 'firebase/functions';

// ---- Firebase Config from Environment ----
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// ---- Validation ----
const requiredKeys = ['apiKey', 'authDomain', 'projectId', 'messagingSenderId', 'appId'] as const;
const missingKeys = requiredKeys.filter((key) => !firebaseConfig[key]);

if (missingKeys.length > 0) {
  console.warn('[Firebase] Missing config keys:', missingKeys.join(', '));
  console.warn('[Firebase] Make sure to set VITE_* environment variables');
}

// ---- Initialize Firebase ----
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let functions: Functions;

if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

auth = getAuth(app);
db = getFirestore(app);
functions = getFunctions(app, 'asia-south1'); // Mumbai region for Indian users

// ---- Emulator Connection (Development) ----
if (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
  console.log('[Firebase] Connecting to emulators...');
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, 'localhost', 8080);
  connectFunctionsEmulator(functions, 'localhost', 5001);
}

// ---- Auth Persistence ----
import { setPersistence, browserLocalPersistence } from 'firebase/auth';

setPersistence(auth, browserLocalPersistence).catch((error) => {
  console.error('[Firebase] Auth persistence error:', error);
});

// ---- Export ----
export { app, auth, db, functions };

// ---- Helper Functions ----
export async function getCurrentUserToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken();
}

export function getAuthInstance(): Auth {
  return auth;
}

export function getFirestoreInstance(): Firestore {
  return db;
}

export function getFunctionsInstance(): Functions {
  return functions;
}

// ---- Type Augmentation for Vite ----
declare global {
  interface ImportMetaEnv {
    readonly VITE_FIREBASE_API_KEY: string;
    readonly VITE_FIREBASE_AUTH_DOMAIN: string;
    readonly VITE_FIREBASE_PROJECT_ID: string;
    readonly VITE_FIREBASE_STORAGE_BUCKET: string;
    readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string;
    readonly VITE_FIREBASE_APP_ID: string;
    readonly VITE_FIREBASE_MEASUREMENT_ID: string;
    readonly VITE_USE_FIREBASE_EMULATORS: 'true' | 'false';
    readonly VITE_API_URL: string;
    readonly VITE_SOCKET_URL: string;
    readonly VITE_GOOGLE_DRIVE_CLIENT_ID: string;
    readonly VITE_GOOGLE_DRIVE_CLIENT_SECRET: string;
    readonly VITE_GOOGLE_DRIVE_REDIRECT_URI: string;
  }
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}