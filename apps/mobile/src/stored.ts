import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';

/**
 * A small setting kept on this phone and shared by every screen. Read before the first screen shows, so
 * nothing flashes. `valid` guards against values saved by an older version of the app.
 */
export function stored<T>(key: string, initial: T, valid: (saved: T) => boolean) {
  let value = initial;
  try {
    const saved = JSON.parse(SecureStore.getItem(key) ?? 'null') as T | null;
    if (saved !== null && valid(saved)) value = saved;
  } catch {
    // unreadable: keep the initial value
  }
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return {
    use: () => useSyncExternalStore(subscribe, () => value),
    set: (next: T) => {
      value = next;
      SecureStore.setItem(key, JSON.stringify(next));
      listeners.forEach((l) => l());
    },
  };
}
