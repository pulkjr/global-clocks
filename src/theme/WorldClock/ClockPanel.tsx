import React, {useMemo, useState} from 'react';
import clsx from 'clsx';
import ClockCard from './ClockCard';
import AddClockForm from './AddClockForm';
import {CheckIcon, GlobeArt, PencilIcon} from './Icons';
import {cityFromTimeZone, formatTime, getLocalTimeZone} from './time';
import {useNow} from './useNow';
import type {ClocksApi} from './usePersistentClocks';
import styles from './styles.module.css';

type Props = {
  title: string;
  api: ClocksApi;
  showLocal: boolean;
  allowUserEdits: boolean;
};

/** Splits "World Clock" around the globe art: "World" [globe] "Clock". */
function splitTitle(title: string): [string, string] {
  const i = title.lastIndexOf(' ');
  return i > 0 ? [title.slice(0, i), title.slice(i + 1)] : [title, ''];
}

export default function ClockPanel({title, api, showLocal, allowUserEdits}: Props) {
  const now = useNow(true);
  const localTimeZone = useMemo(() => getLocalTimeZone(), []);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const {clocks, hour12} = api;
  const [before, after] = splitTitle(title);

  return (
    <>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.formatToggle}
          onClick={() => api.setHour12(!hour12)}
          aria-label={`Switch to ${hour12 ? '24-hour' : '12-hour'} time`}
          title={`Switch to ${hour12 ? '24-hour' : '12-hour'} time`}>
          {hour12 ? '12h' : '24h'}
        </button>
        {allowUserEdits && clocks.length > 0 && (
          <button
            type="button"
            className={clsx(styles.iconButton, editing && styles.iconButtonActive)}
            onClick={() => setEditing((v) => !v)}
            aria-pressed={editing}
            aria-label={editing ? 'Done editing clocks' : 'Edit clocks'}
            title={editing ? 'Done' : 'Edit clocks'}>
            {editing ? <CheckIcon size={14} /> : <PencilIcon size={14} />}
          </button>
        )}
      </div>

      <header className={styles.header}>
        {showLocal && (
          <p className={styles.here}>
            It&apos;s {formatTime(now, localTimeZone, hour12)} here in{' '}
            {cityFromTimeZone(localTimeZone)}
          </p>
        )}
        <h2 className={styles.title}>
          <span>{before}</span>
          <GlobeArt className={styles.titleGlobe} />
          {after && <span>{after}</span>}
        </h2>
      </header>

      {clocks.length > 0 ? (
        <ul className={styles.cards}>
          {clocks.map((clock, i) => (
            <ClockCard
              key={clock.id}
              label={clock.label}
              timeZone={clock.timeZone}
              now={now}
              localTimeZone={localTimeZone}
              hour12={hour12}
              editing={editing}
              isFirst={i === 0}
              isLast={i === clocks.length - 1}
              onRename={(label) => api.renameClock(clock.id, label)}
              onRemove={() => api.removeClock(clock.id)}
              onMove={(dir) => api.moveClock(clock.id, dir)}
            />
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>No cities yet.</p>
      )}

      {allowUserEdits &&
        (adding ? (
          <AddClockForm
            onAdd={(clock) => {
              api.addClock(clock);
              setAdding(false);
            }}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <button type="button" className={styles.addCity} onClick={() => setAdding(true)}>
            + Add a city
          </button>
        ))}

      {allowUserEdits && api.isCustomized && (editing || adding) && (
        <button type="button" className={styles.linkButton} onClick={api.resetToDefaults}>
          Reset to site defaults
        </button>
      )}
    </>
  );
}
