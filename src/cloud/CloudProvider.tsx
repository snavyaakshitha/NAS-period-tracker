import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useStore } from '../state/store';
import { cloudConfigured } from './config';
import { deleteCloudAccount, pullCloud, pushCloud, resetPassword, signInWithApple, signInWithEmail, signOutCloud, watchUser } from './firebase';
import { mergeData, toCloud } from './merge';

export type SyncState = 'off' | 'signed-out' | 'syncing' | 'synced' | 'error';
interface CloudCtx {
  configured: boolean;
  email: string | null;
  signedIn: boolean;
  state: SyncState;
  lastSynced: number | null;
  error: string | null;
  signIn: () => Promise<boolean>;
  signInEmail: (email: string, password: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}
const Ctx = createContext<CloudCtx | null>(null);
export const useCloud = () => { const c = useContext(Ctx); if (!c) throw new Error('CloudProvider missing'); return c; };

/** Keeps the phone and the person's cloud copy in step. The phone copy is always used first, so the app works offline. */
export function CloudProvider({ children }: { children: React.ReactNode }) {
  const { data, ready, decoy, replaceAll } = useStore();
  const [uid, setUid] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [state, setState] = useState<SyncState>(cloudConfigured ? 'signed-out' : 'off');
  const [lastSynced, setLastSynced] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const restoredFor = useRef<string | null>(null);
  const dataRef = useRef(data); dataRef.current = data;

  useEffect(() => watchUser((u) => { setUid(u?.uid ?? null); setEmail(u?.email ?? null); if (!u) { restoredFor.current = null; setState(cloudConfigured ? 'signed-out' : 'off'); } }), []);

  // On sign-in (including after a reinstall): fetch the cloud copy, merge, save both ways.
  useEffect(() => {
    if (!uid || !ready || decoy || restoredFor.current === uid) return;
    restoredFor.current = uid;
    (async () => {
      setState('syncing'); setError(null);
      try {
        const remote = await pullCloud(uid);
        const merged = remote ? mergeData(dataRef.current, remote) : dataRef.current;
        if (remote) replaceAll(merged);
        await pushCloud(uid, toCloud(merged));
        setState('synced'); setLastSynced(Date.now());
      } catch (e: any) { setState('error'); setError(e?.message ?? 'Could not sync.'); restoredFor.current = null; }
    })();
  }, [uid, ready, decoy, replaceAll]);

  // After that, upload a couple of seconds after each change. The decoy profile is never uploaded.
  useEffect(() => {
    if (!uid || decoy || restoredFor.current !== uid) return;
    const t = setTimeout(async () => {
      setState('syncing');
      try { await pushCloud(uid, toCloud(dataRef.current)); setState('synced'); setLastSynced(Date.now()); setError(null); }
      catch (e: any) { setState('error'); setError(e?.message ?? 'Could not sync.'); }
    }, 2000);
    return () => clearTimeout(t);
  }, [data.meta.updatedAt, uid, decoy]);

  const signIn = useCallback(async () => { setError(null); try { return await signInWithApple(); } catch (e: any) { setError(e?.message ?? 'Sign-in failed.'); return false; } }, []);
  const signInEmail = useCallback(async (e: string, p: string) => { setError(null); try { await signInWithEmail(e, p); return true; } catch (x: any) { setError(x?.message ?? 'Sign-in failed.'); return false; } }, []);
  const reset = useCallback(async (e: string) => { setError(null); try { await resetPassword(e); return true; } catch (x: any) { setError(x?.message ?? 'Could not send the email.'); return false; } }, []);
  const signOut = useCallback(async () => { await signOutCloud(); }, []);
  const deleteAccount = useCallback(async () => { await deleteCloudAccount(); }, []);

  return (
    <Ctx.Provider value={{ configured: cloudConfigured, email, signedIn: !!uid, state, lastSynced, error, signIn, signInEmail, resetPassword: reset, signOut, deleteAccount }}>
      {children}
    </Ctx.Provider>
  );
}
