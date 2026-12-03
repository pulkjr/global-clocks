import React, {useEffect, useId, useMemo, useRef, useState} from 'react';
import {cityFromTimeZone, isValidTimeZone, listTimeZones} from './time';
import styles from './styles.module.css';

type Props = {
  onAdd: (clock: {label: string; timeZone: string}) => void;
  onCancel: () => void;
};

export default function AddClockForm({onAdd, onCancel}: Props) {
  const zones = useMemo(() => listTimeZones(), []);
  const listId = useId();
  const zoneRef = useRef<HTMLInputElement>(null);
  const [zone, setZone] = useState('');
  const [label, setLabel] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => zoneRef.current?.focus(), []);

  /** Accepts "Europe/Paris", "europe/paris" or just the city part, "paris". */
  const resolveZone = (input: string): string | null => {
    const wanted = input.trim().replace(/ /g, '_').toLowerCase();
    if (!wanted) return null;
    const match =
      zones.find((z) => z.toLowerCase() === wanted) ??
      zones.find((z) => (z.split('/').pop() ?? '').toLowerCase() === wanted);
    if (match) return match;
    return isValidTimeZone(input.trim()) ? input.trim() : null;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const tz = resolveZone(zone);
    if (!tz) {
      setError('Pick a time zone from the list, e.g. Europe/Paris.');
      return;
    }
    onAdd({label: label.trim() || cityFromTimeZone(tz), timeZone: tz});
  };

  const resolved = resolveZone(zone);

  return (
    <form
      className={styles.addForm}
      onSubmit={submit}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onCancel();
        }
      }}>
      <input
        ref={zoneRef}
        className={styles.input}
        list={listId}
        value={zone}
        onChange={(e) => {
          setZone(e.target.value);
          setError(null);
        }}
        placeholder="City or time zone"
        aria-label="City or time zone"
        aria-invalid={error ? true : undefined}
        autoComplete="off"
        spellCheck={false}
      />
      <datalist id={listId}>
        {zones.map((z) => (
          <option key={z} value={z} />
        ))}
      </datalist>
      <input
        className={styles.input}
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder={resolved ? cityFromTimeZone(resolved) : 'Display name (optional)'}
        aria-label="Display name"
      />
      <div className={styles.formButtons}>
        <button type="button" className={styles.ghostButton} onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className={styles.addButton}>
          Add
        </button>
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
