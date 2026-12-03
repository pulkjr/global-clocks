/**
 * Serialization for the visitor's clock preferences. Kept free of React so it
 * can be unit tested directly.
 *
 * `clocks: null` means "not customized": the visitor keeps following the site
 * author's defaults, so changing docusaurus.config still reaches them.
 */
import {isValidTimeZone} from './time';

export const STORAGE_VERSION = 1;

export type ClockEntry = {
  id: string;
  label: string;
  timeZone: string;
};

export type StoredPrefs = {
  v: typeof STORAGE_VERSION;
  clocks: ClockEntry[] | null;
  hour12: boolean | null;
};

export const EMPTY_PREFS: StoredPrefs = {v: STORAGE_VERSION, clocks: null, hour12: null};

function isClockEntry(x: unknown): x is ClockEntry {
  if (!x || typeof x !== 'object') return false;
  const c = x as Record<string, unknown>;
  return (
    typeof c.id === 'string' &&
    typeof c.label === 'string' &&
    typeof c.timeZone === 'string' &&
    isValidTimeZone(c.timeZone)
  );
}

/** Parses stored JSON; anything missing, corrupt or from another version yields EMPTY_PREFS. */
export function parsePrefs(raw: string | null): StoredPrefs {
  if (!raw) return EMPTY_PREFS;
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (!data || data.v !== STORAGE_VERSION) return EMPTY_PREFS;
    const clocks = Array.isArray(data.clocks)
      ? (data.clocks.filter(isClockEntry) as ClockEntry[])
      : null;
    const hour12 = typeof data.hour12 === 'boolean' ? data.hour12 : null;
    return {v: STORAGE_VERSION, clocks, hour12};
  } catch {
    return EMPTY_PREFS;
  }
}

export function readPrefs(storageKey: string): StoredPrefs {
  try {
    return parsePrefs(window.localStorage.getItem(storageKey));
  } catch {
    // Storage blocked (private mode, sandboxed iframe, ...).
    return EMPTY_PREFS;
  }
}

export function writePrefs(storageKey: string, prefs: StoredPrefs): void {
  try {
    if (prefs.clocks === null && prefs.hour12 === null) {
      window.localStorage.removeItem(storageKey);
    } else {
      window.localStorage.setItem(storageKey, JSON.stringify(prefs));
    }
  } catch {
    // Ignore quota / access errors: preferences just won't persist.
  }
}

export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return [...list];
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}
