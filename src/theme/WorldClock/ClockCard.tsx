import React, {useEffect, useState} from 'react';
import clsx from 'clsx';
import {
  SUNRISE_HOUR,
  SUNSET_HOUR,
  dayDelta,
  dayFraction,
  formatDayDelta,
  formatRelativeOffset,
  formatShortDate,
  getRelativeOffsetMinutes,
  getTimeParts,
  getTzAbbreviation,
  isDaytime,
} from './time';
import {ChevronDownIcon, ChevronUpIcon, CloseIcon} from './Icons';
import styles from './styles.module.css';

type Props = {
  label: string;
  timeZone: string;
  now: Date;
  localTimeZone: string;
  hour12: boolean;
  editing?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  onRename?: (label: string) => void;
  onRemove?: () => void;
  onMove?: (direction: -1 | 1) => void;
};

const DAY_START = `${(SUNRISE_HOUR / 24) * 100}%`;
const DAY_WIDTH = `${((SUNSET_HOUR - SUNRISE_HOUR) / 24) * 100}%`;

export default function ClockCard({
  label,
  timeZone,
  now,
  localTimeZone,
  hour12,
  editing = false,
  isFirst,
  isLast,
  onRename,
  onRemove,
  onMove,
}: Props) {
  const day = isDaytime(now, timeZone);
  const dayLabel = formatDayDelta(dayDelta(now, timeZone, localTimeZone));
  const offsetMinutes = getRelativeOffsetMinutes(now, timeZone, localTimeZone);
  const abbreviation = getTzAbbreviation(now, timeZone);
  const {time, period} = getTimeParts(now, timeZone, hour12);
  const position = `${dayFraction(now, timeZone) * 100}%`;

  const [draft, setDraft] = useState(label);
  useEffect(() => setDraft(label), [label]);

  const commitRename = () => {
    const next = draft.trim();
    if (next && next !== label) onRename?.(next);
    else setDraft(label);
  };

  return (
    <li className={styles.card}>
      <div className={styles.cardTop}>
        {editing ? (
          <input
            className={styles.labelInput}
            value={draft}
            aria-label={`Name for ${timeZone}`}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              } else if (e.key === 'Escape') {
                e.stopPropagation();
                setDraft(label);
              }
            }}
          />
        ) : (
          <span className={styles.city} title={timeZone.replace(/_/g, ' ')}>
            {label}
          </span>
        )}

        {editing ? (
          <span className={styles.cardActions}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => onMove?.(-1)}
              disabled={isFirst}
              aria-label={`Move ${label} up`}>
              <ChevronUpIcon size={16} />
            </button>
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => onMove?.(1)}
              disabled={isLast}
              aria-label={`Move ${label} down`}>
              <ChevronDownIcon size={16} />
            </button>
            <button
              type="button"
              className={clsx(styles.iconButton, styles.danger)}
              onClick={onRemove}
              aria-label={`Remove ${label}`}>
              <CloseIcon size={16} />
            </button>
          </span>
        ) : (
          <time className={styles.time} dateTime={now.toISOString()}>
            {time}
            {period && <span className={styles.period}>{period}</span>}
          </time>
        )}
      </div>

      <div className={styles.cardMeta}>
        <span className={styles.date}>
          {formatShortDate(now, timeZone)}
          {dayLabel && <span className={styles.dayBadge}>{dayLabel}</span>}
        </span>
        <span className={styles.zone}>
          {abbreviation}
          {offsetMinutes !== 0 && ` ${formatRelativeOffset(offsetMinutes)}`}
        </span>
      </div>

      <div className={styles.track} aria-hidden="true">
        <span className={styles.trackDay} style={{left: DAY_START, width: DAY_WIDTH}} />
        <span
          className={clsx(styles.marker, day ? styles.sun : styles.moon)}
          style={{left: position}}
        />
      </div>
      <span className={styles.srOnly}>{day ? 'Daytime' : 'Nighttime'}</span>
    </li>
  );
}
