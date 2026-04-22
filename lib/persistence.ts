import { db, isFirebaseReady } from "./firebase";
import { doc, setDoc, getDoc, onSnapshot, Unsubscribe } from "firebase/firestore";

export interface ArdesosGates {
  n1_triage: boolean;
  n2_simulator: boolean;
  n3_qa_auditor: boolean;
  n4_retention: boolean;
  n5_optimization: boolean;
  n6_deployment: boolean;
}

export interface UserProgress {
  gates: ArdesosGates;
  currentConcept: string | null;
  completedTests: number;
  lastActive: number;
  streak: number;
}

const DEFAULT_GATES: ArdesosGates = {
  n1_triage: false,
  n2_simulator: false,
  n3_qa_auditor: false,
  n4_retention: false,
  n5_optimization: false,
  n6_deployment: false,
};

const STORAGE_KEY = "ardesos_progress";

// LocalStorage fallback for offline/demo mode
function saveToLocalStorage(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error("LocalStorage save failed:", error);
  }
}

function loadFromLocalStorage(): UserProgress | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

// Save progress (Firestore + localStorage backup)
export async function saveProgress(
  userId: string, 
  progress: Partial<UserProgress>
): Promise<void> {
  const currentProgress = await loadProgress(userId);
  
  const updatedProgress: UserProgress = {
    ...currentProgress,
    ...progress,
    lastActive: Date.now(),
  };

  // Always save to localStorage as backup
  saveToLocalStorage(updatedProgress);

  // Save to Firestore if available
  if (isFirebaseReady() && db) {
    try {
      await setDoc(doc(db, "progress", userId), updatedProgress, { merge: true });
    } catch (error) {
      console.error("Firestore save failed, using localStorage:", error);
    }
  }
}

// Load progress (Firestore with localStorage fallback)
export async function loadProgress(userId: string): Promise<UserProgress> {
  // Try Firestore first
  if (isFirebaseReady() && db) {
    try {
      const snap = await getDoc(doc(db, "progress", userId));
      if (snap.exists()) {
        const data = snap.data() as UserProgress;
        // Update localStorage cache
        saveToLocalStorage(data);
        return data;
      }
    } catch (error) {
      console.error("Firestore load failed, checking localStorage:", error);
    }
  }

  // Fallback to localStorage
  const localProgress = loadFromLocalStorage();
  if (localProgress) {
    return localProgress;
  }

  // Return default
  return {
    gates: DEFAULT_GATES,
    currentConcept: null,
    completedTests: 0,
    lastActive: Date.now(),
    streak: 0,
  };
}

// Subscribe to real-time progress updates
export function subscribeToProgress(
  userId: string,
  callback: (progress: UserProgress) => void
): Unsubscribe | null {
  if (!isFirebaseReady() || !db) {
    // Return mock unsubscribe for localStorage mode
    const localProgress = loadFromLocalStorage();
    if (localProgress) {
      callback(localProgress);
    }
    return null;
  }

  return onSnapshot(
    doc(db, "progress", userId),
    (snap) => {
      if (snap.exists()) {
        callback(snap.data() as UserProgress);
      }
    },
    (error) => {
      console.error("Progress subscription error:", error);
    }
  );
}

// Reset progress
export async function resetProgress(userId: string): Promise<void> {
  const defaultProgress: UserProgress = {
    gates: DEFAULT_GATES,
    currentConcept: null,
    completedTests: 0,
    lastActive: Date.now(),
    streak: 0,
  };

  await saveProgress(userId, defaultProgress);
}
