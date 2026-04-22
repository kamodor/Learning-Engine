import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

export const isConfigValid = firebaseConfig.apiKey && firebaseConfig.apiKey !== '';

export const app = isConfigValid ? (getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)) : null;
export const db = app ? getFirestore(app, firebaseConfig.firestoreDatabaseId) : ({} as any);
export const auth = app ? getAuth(app) : ({} as any);
export const googleProvider = isConfigValid ? new GoogleAuthProvider() : null;
