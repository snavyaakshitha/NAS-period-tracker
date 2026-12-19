import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Auth, OAuthProvider, User, deleteUser, getAuth, initializeAuth, onAuthStateChanged, reauthenticateWithCredential, signInWithCredential, signOut } from 'firebase/auth';
import { Firestore, deleteDoc, doc, getDoc, initializeFirestore, serverTimestamp, setDoc } from 'firebase/firestore';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { cloudConfigured, firebaseConfig } from './config';
import { AppData } from '../state/types';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

function init() {
  if (!cloudConfigured) return null;
  if (!app) {
    app = getApps()[0] ?? initializeApp(firebaseConfig);
    if (Platform.OS === 'web') auth = getAuth(app);
    else {
      // Metro resolves firebase/auth to its React Native build, which exports this. Keeps you signed in across launches.
      const { getReactNativePersistence } = require('firebase/auth') as { getReactNativePersistence: (s: unknown) => any };
      try { auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) }); }
      catch { auth = getAuth(app); } // already initialized (fast refresh)
    }
    db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
  }
  return { auth: auth!, db: db! };
}

export function watchUser(cb: (u: User | null) => void): () => void {
  const f = init();
  if (!f) { cb(null); return () => {}; }
  return onAuthStateChanged(f.auth, cb);
}

export async function appleAvailable(): Promise<boolean> {
  if (Platform.OS !== 'ios' || !cloudConfigured) return false;
  try { return await AppleAuthentication.isAvailableAsync(); } catch { return false; }
}

async function appleCredential() {
  // A random nonce, sent hashed to Apple and raw to Firebase, ties the Apple token to this sign-in.
  const raw = Crypto.randomUUID() + Crypto.randomUUID();
  const hashed = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw);
  const res = await AppleAuthentication.signInAsync({
    requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
    nonce: hashed,
  });
  if (!res.identityToken) throw new Error('Apple did not return a sign-in token.');
  return new OAuthProvider('apple.com').credential({ idToken: res.identityToken, rawNonce: raw });
}

/** Returns false if the person cancelled the Apple sheet. */
export async function signInWithApple(): Promise<boolean> {
  const f = init();
  if (!f) throw new Error('Cloud backup is not set up yet.');
  try { await signInWithCredential(f.auth, await appleCredential()); return true; }
  catch (e: any) { if (e?.code === 'ERR_REQUEST_CANCELED') return false; throw e; }
}

export async function signOutCloud() { const f = init(); if (f) await signOut(f.auth); }

const userDoc = (uid: string) => doc(init()!.db, 'users', uid);

export async function pullCloud(uid: string): Promise<AppData | null> {
  const snap = await getDoc(userDoc(uid));
  if (!snap.exists()) return null;
  const v = snap.data() as { data?: string };
  try { return v.data ? (JSON.parse(v.data) as AppData) : null; } catch { return null; }
}

export async function pushCloud(uid: string, data: AppData): Promise<void> {
  // Stored as one JSON string per person: simple, and well under Firestore's 1 MiB limit even after years of logs.
  await setDoc(userDoc(uid), { schema: 1, data: JSON.stringify(data), clientUpdatedAt: data.meta.updatedAt, savedAt: serverTimestamp() });
}

/** Deletes the cloud copy and the sign-in account. Asks Apple again if Firebase needs a fresh sign-in. */
export async function deleteCloudAccount(): Promise<void> {
  const f = init();
  const user = f?.auth.currentUser;
  if (!f || !user) return;
  await deleteDoc(userDoc(user.uid));
  try { await deleteUser(user); }
  catch (e: any) {
    if (e?.code !== 'auth/requires-recent-login') throw e;
    await reauthenticateWithCredential(user, await appleCredential());
    await deleteUser(user);
  }
}
