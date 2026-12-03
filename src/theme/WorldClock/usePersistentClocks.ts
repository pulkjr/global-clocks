import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  EMPTY_PREFS,
  type ClockEntry,
  type StoredPrefs,
  makeId,
  moveItem,
  readPrefs,
  writePrefs,
} from './storage';

type ClockDefault = {label: string; timeZone: string};

type Args = {
  defaults: ClockDefault[];
  defaultHour12: boolean;
  storageKey: string;
  allowUserEdits: boolean;
};

export type ClocksApi = {
  clocks: ClockEntry[];
  hour12: boolean;
  isCustomized: boolean;
  setHour12: (value: boolean) => void;
  addClock: (clock: ClockDefault) => void;
  removeClock: (id: string) => void;
  renameClock: (id: string, label: string) => void;
  moveClock: (id: string, direction: -1 | 1) => void;
  resetToDefaults: () => void;
};

export function usePersistentClocks({
  defaults,
  defaultHour12,
  storageKey,
  allowUserEdits,
}: Args): ClocksApi {
  // Start from EMPTY_PREFS so the server render and first client render match;
  // real preferences are read after mount.
  const [prefs, setPrefs] = useState<StoredPrefs>(EMPTY_PREFS);

  useEffect(() => {
    setPrefs(readPrefs(storageKey));
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey || e.key === null) setPrefs(readPrefs(storageKey));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [storageKey]);

  const defaultEntries = useMemo<ClockEntry[]>(
    () => defaults.map((c, i) => ({id: `default-${i}`, ...c})),
    [defaults],
  );

  const clocks =
    allowUserEdits && prefs.clocks !== null ? prefs.clocks : defaultEntries;
  const hour12 = prefs.hour12 ?? defaultHour12;

  const commit = useCallback(
    (update: (current: StoredPrefs) => StoredPrefs) => {
      setPrefs((current) => {
        const next = update(current);
        writePrefs(storageKey, next);
        return next;
      });
    },
    [storageKey],
  );

  const updateClocks = useCallback(
    (fn: (list: ClockEntry[]) => ClockEntry[]) => {
      if (!allowUserEdits) return;
      commit((cur) => ({...cur, clocks: fn(cur.clocks ?? defaultEntries)}));
    },
    [allowUserEdits, commit, defaultEntries],
  );

  return {
    clocks,
    hour12,
    isCustomized: allowUserEdits && prefs.clocks !== null,
    setHour12: (value) => commit((cur) => ({...cur, hour12: value})),
    addClock: (clock) =>
      updateClocks((list) => [...list, {id: makeId(), ...clock}]),
    removeClock: (id) => updateClocks((list) => list.filter((c) => c.id !== id)),
    renameClock: (id, label) =>
      updateClocks((list) => list.map((c) => (c.id === id ? {...c, label} : c))),
    moveClock: (id, direction) =>
      updateClocks((list) => {
        const i = list.findIndex((c) => c.id === id);
        return i < 0 ? list : moveItem(list, i, i + direction);
      }),
    resetToDefaults: () => commit((cur) => ({...cur, clocks: null})),
  };
}
