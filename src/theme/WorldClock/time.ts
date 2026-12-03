/**
 * Pure, timezone-aware helpers built on Intl. No dependencies, so they run the
 * same way in the browser and in tests.
 */

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(
  timeZone: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${timeZone}|${JSON.stringify(options)}`;
  let fmt = formatterCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', {timeZone, ...options});
    formatterCache.set(key, fmt);
  }
  return fmt;
}

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

/** Wall-clock components of `date` as seen in `timeZone`. */
export function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const parts = getFormatter(timeZone, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    // Some engines emit "24" for midnight even with h23.
    hour: get('hour') % 24,
    minute: get('minute'),
    second: get('second'),
  };
}

/** UTC offset of `timeZone` at instant `date`, in minutes (DST aware). */
export function getTzOffsetMinutes(date: Date, timeZone: string): number {
  const p = getZonedParts(date, timeZone);
  const asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const actual = Math.floor(date.getTime() / 1000) * 1000;
  return Math.round((asUTC - actual) / 60000);
}

/** The visitor's own time zone. */
export function getLocalTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/** Formats a minute difference as "+5h", "-3:30h" or "same". */
export function formatRelativeOffset(diffMinutes: number): string {
  if (diffMinutes === 0) return 'same';
  const sign = diffMinutes > 0 ? '+' : '-';
  const abs = Math.abs(diffMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}h`;
}

/** Offset of `timeZone` relative to `baseTimeZone`, in minutes. */
export function getRelativeOffsetMinutes(
  date: Date,
  timeZone: string,
  baseTimeZone: string,
): number {
  return getTzOffsetMinutes(date, timeZone) - getTzOffsetMinutes(date, baseTimeZone);
}

/**
 * Calendar-day difference between `timeZone` and `baseTimeZone` at `date`:
 * 1 = tomorrow there, -1 = yesterday there, 0 = same day.
 */
export function dayDelta(date: Date, timeZone: string, baseTimeZone: string): number {
  const a = getZonedParts(date, timeZone);
  const b = getZonedParts(date, baseTimeZone);
  const da = Date.UTC(a.year, a.month - 1, a.day);
  const db = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((da - db) / 86400000);
}

export function formatDayDelta(delta: number): string | null {
  if (delta === 0) return null;
  if (delta === 1) return 'Tomorrow';
  if (delta === -1) return 'Yesterday';
  return delta > 0 ? `+${delta} days` : `${delta} days`;
}

/** Fixed daylight window (no coordinates needed): 07:00 sunrise, 18:00 sunset. */
export const SUNRISE_HOUR = 7;
export const SUNSET_HOUR = 18;

/** True between SUNRISE_HOUR and SUNSET_HOUR local time at `timeZone`. */
export function isDaytime(date: Date, timeZone: string): boolean {
  const {hour} = getZonedParts(date, timeZone);
  return hour >= SUNRISE_HOUR && hour < SUNSET_HOUR;
}

/** Position of the local time within the day at `timeZone`, from 0 (00:00) to 1 (24:00). */
export function dayFraction(date: Date, timeZone: string): number {
  const {hour, minute} = getZonedParts(date, timeZone);
  return (hour * 60 + minute) / 1440;
}

/** Splits a formatted time into the clock digits and the AM/PM suffix (empty in 24h). */
export function getTimeParts(
  date: Date,
  timeZone: string,
  hour12: boolean,
): {time: string; period: string} {
  const parts = getFormatter(
    timeZone,
    hour12
      ? {hour: 'numeric', minute: '2-digit', hour12: true}
      : {hour: '2-digit', minute: '2-digit', hourCycle: 'h23'},
  ).formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';
  return {time: `${pick('hour')}:${pick('minute')}`, period: hour12 ? pick('dayPeriod') : ''};
}

/** "Thu Dec 3" as seen in `timeZone`. */
export function formatShortDate(date: Date, timeZone: string): string {
  const parts = getFormatter(timeZone, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';
  return `${pick('weekday')} ${pick('month')} ${pick('day')}`;
}

/**
 * Common abbreviations for zones whose CLDR short name is only "GMT+X" in
 * English. Only zones without DST, so a single abbreviation is always right.
 */
const ABBREVIATIONS: Record<string, string> = {
  'Asia/Tokyo': 'JST',
  'Asia/Seoul': 'KST',
  'Asia/Kolkata': 'IST',
  'Asia/Calcutta': 'IST',
  'Asia/Shanghai': 'CST',
  'Asia/Hong_Kong': 'HKT',
  'Asia/Singapore': 'SGT',
  'Asia/Manila': 'PHT',
  'Asia/Jakarta': 'WIB',
  'Asia/Bangkok': 'ICT',
  'Asia/Karachi': 'PKT',
  'Asia/Dubai': 'GST',
  'Asia/Taipei': 'CST',
  'Africa/Johannesburg': 'SAST',
  'Africa/Lagos': 'WAT',
  'Africa/Nairobi': 'EAT',
  'Australia/Brisbane': 'AEST',
  'Australia/Perth': 'AWST',
  'America/Sao_Paulo': 'BRT',
  'America/Argentina/Buenos_Aires': 'ART',
};

const isGmtOffset = (name: string) => /^(GMT|UTC)[+-−]/.test(name);

/** Short zone name such as "PST", "BST", "JST"; falls back to "GMT+9". */
export function getTzAbbreviation(date: Date, timeZone: string): string {
  const shortName = (locale: string) =>
    new Intl.DateTimeFormat(locale, {timeZone, timeZoneName: 'short'})
      .formatToParts(date)
      .find((p) => p.type === 'timeZoneName')?.value ?? '';
  const us = shortName('en-US');
  if (!isGmtOffset(us)) return us;
  if (ABBREVIATIONS[timeZone]) return ABBREVIATIONS[timeZone]!;
  const gb = shortName('en-GB');
  return isGmtOffset(gb) ? us : gb;
}

export function formatTime(date: Date, timeZone: string, hour12: boolean): string {
  return getFormatter(
    timeZone,
    hour12
      ? {hour: 'numeric', minute: '2-digit', hour12: true}
      : {hour: '2-digit', minute: '2-digit', hourCycle: 'h23'},
  ).format(date);
}

export function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone) return false;
  try {
    new Intl.DateTimeFormat('en-US', {timeZone});
    return true;
  } catch {
    return false;
  }
}

/** "America/Los_Angeles" -> "Los Angeles", "America/Argentina/Buenos_Aires" -> "Buenos Aires". */
export function cityFromTimeZone(timeZone: string): string {
  const last = timeZone.split('/').pop() ?? timeZone;
  return last.replace(/_/g, ' ');
}

const FALLBACK_ZONES = [
  'UTC',
  'America/Los_Angeles',
  'America/Denver',
  'America/Chicago',
  'America/New_York',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Africa/Johannesburg',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Pacific/Auckland',
];

let zoneCache: string[] | null = null;

/** All IANA zones the runtime supports (falls back to a short list). */
export function listTimeZones(): string[] {
  if (zoneCache) return zoneCache;
  const supported = (
    Intl as unknown as {supportedValuesOf?: (key: string) => string[]}
  ).supportedValuesOf;
  let zones: string[] = FALLBACK_ZONES;
  if (typeof supported === 'function') {
    try {
      zones = supported('timeZone');
    } catch {
      // keep fallback
    }
  }
  zoneCache = zones.includes('UTC') ? zones : ['UTC', ...zones];
  return zoneCache;
}
