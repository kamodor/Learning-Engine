import { initializeApp, FirebaseApp } from "firebase/app";
import { getFirestore, Firestore } from "firebase/firestore";
import { getAuth, Auth, GoogleAuthProvider } from "firebase/auth";
import firebaseConfig from "./firebase-applet-config.json";

// Type-safe nullable instances
let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;
export const googleProvider = new GoogleAuthProvider();

// Validation flag
export const isConfigValid: boolean = Boolean(
  firebaseConfig?.projectId && 
  firebaseConfig?.apiKey
);

// Initialize Firebase with proper error handling
try {
  if (isConfigValid) {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "(default)");
    auth = getAuth(app);
    console.log("✅ Firebase initialized successfully");
  } else {
    console.warn("⚠️ Firebase config incomplete - running in demo mode");
  }
} catch (error) {
  console.error("❌ Firebase initialization failed:", error);
}

// Export with proper types
export { app, db, auth };

// Helper functions for safe access
export function requireDb(): Firestore {
  if (!db) {
    throw new Error(
      "Firestore is not initialized. Check firebase-applet-config.json"
    );
  }
  return db;
}

export function requireAuth(): Auth {
  if (!auth) {
    throw new Error(
      "Firebase Auth is not initialized. Check firebase-applet-config.json"
    );
  }
  return auth;
}

// Type guard for checking if Firebase is ready
export function isFirebaseReady(): boolean {
  return isConfigValid && db !== null && auth !== null;
}
