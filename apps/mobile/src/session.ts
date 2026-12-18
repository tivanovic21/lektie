// The logged-in user, kept in the phone's secure storage so the app stays logged in.
import { useQuery, type QueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';

import { setToken } from './api';
import type { Session } from './types/lektie';

const KEY = 'lektie.session';

export async function loadSession(): Promise<Session | null> {
  const raw = await SecureStore.getItemAsync(KEY);
  const session: Session | null = raw ? JSON.parse(raw) : null;
  setToken(session?.token ?? null);
  return session;
}

export async function saveSession(session: Session | null) {
  setToken(session?.token ?? null);
  if (session) await SecureStore.setItemAsync(KEY, JSON.stringify(session));
  else await SecureStore.deleteItemAsync(KEY);
}

export function useSession() {
  return useQuery({ queryKey: ['session'], queryFn: loadSession, staleTime: Infinity });
}

/** Forget everything the previous user loaded, then show the login screen. */
export async function logout(queryClient: QueryClient) {
  await saveSession(null);
  // Keep the session query itself: the root layout is watching it, and it is what shows the login screen.
  queryClient.setQueryData(['session'], null);
  queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'session' });
}
