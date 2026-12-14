import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { DailyLog, UserProfile } from './types/tracker';
import { handleFirestoreError, OperationType } from './utils/firestoreErrors';
import { sanitizeDailyLogForStorage, sanitizeProfileForStorage } from './utils/trackerLogic';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

export async function ensureCloudUserProfile(
  uid: string,
  fallbackProfile: UserProfile,
): Promise<UserProfile> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      return sanitizeProfileForStorage(data, uid);
    }
    const clean = sanitizeProfileForStorage(fallbackProfile, uid);
    await setDoc(ref, {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path, auth);
  }
}

export async function saveCloudUserProfile(uid: string, profile: UserProfile): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const clean = sanitizeProfileForStorage(profile, uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: clean.displayName,
        theme: clean.theme,
        lockEnabled: clean.lockEnabled,
        lockHash: clean.lockHash,
        goals: clean.goals,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path, auth);
  }
}

export async function saveCloudDailyLog(uid: string, log: DailyLog): Promise<void> {
  const clean = sanitizeDailyLogForStorage(log, uid);
  const path = `users/${uid}/dailyLogs/${clean.dateKey}`;
  const ref = doc(db, 'users', uid, 'dailyLogs', clean.dateKey);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        namoz: clean.namoz,
        uyqu: clean.uyqu,
        amallar: clean.amallar,
        vazifalar: clean.vazifalar,
        odamiylik: clean.odamiylik,
        kitob: clean.kitob,
        tahlil: clean.tahlil,
        sportlar: clean.sportlar,
        quron: clean.quron,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path, auth);
  }
}

export function subscribeToCloudUserProfile(
  uid: string,
  onData: (profile: UserProfile) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  return onSnapshot(
    ref,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(sanitizeProfileForStorage(snapshot.data() as UserProfile, uid));
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path, auth);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    },
  );
}

export function subscribeToCloudDailyLogs(
  uid: string,
  onData: (logs: Record<string, DailyLog>) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/dailyLogs`;
  const q = query(
    collection(db, 'users', uid, 'dailyLogs'),
    where('ownerId', '==', uid),
    limit(31),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const nextLogs: Record<string, DailyLog> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as DailyLog;
        nextLogs[docSnap.id] = sanitizeDailyLogForStorage(data, uid);
      });
      onData(nextLogs);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path, auth);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    },
  );
}
