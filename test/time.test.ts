import {describe, expect, it} from 'vitest';
import {
  cityFromTimeZone,
  dayDelta,
  formatDayDelta,
  formatRelativeOffset,
  dayFraction,
  formatShortDate,
  formatTime,
  getTimeParts,
  getTzAbbreviation,
  getRelativeOffsetMinutes,
  getTzOffsetMinutes,
  isDaytime,
  isValidTimeZone,
  listTimeZones,
} from '../src/theme/WorldClock/time';

describe('getTzOffsetMinutes', () => {
  it('follows DST in America/Los_Angeles', () => {
    expect(getTzOffsetMinutes(new Date('2026-01-15T12:00:00Z'), 'America/Los_Angeles')).toBe(-480);
    expect(getTzOffsetMinutes(new Date('2026-07-15T12:00:00Z'), 'America/Los_Angeles')).toBe(-420);
  });

  it('handles half and three-quarter hour zones', () => {
    const d = new Date('2026-03-01T00:00:00Z');
    expect(getTzOffsetMinutes(d, 'Asia/Kolkata')).toBe(330);
    expect(getTzOffsetMinutes(d, 'Asia/Kathmandu')).toBe(345);
    expect(getTzOffsetMinutes(d, 'UTC')).toBe(0);
  });

  it('is correct around midnight', () => {
    expect(getTzOffsetMinutes(new Date('2026-03-01T15:00:00Z'), 'Asia/Tokyo')).toBe(540);
  });
});

describe('relative offsets', () => {
  it('formats differences', () => {
    expect(formatRelativeOffset(0)).toBe('same');
    expect(formatRelativeOffset(300)).toBe('+5h');
    expect(formatRelativeOffset(-210)).toBe('-3:30h');
    expect(formatRelativeOffset(345)).toBe('+5:45h');
  });

  it('computes zone vs base zone', () => {
    const d = new Date('2026-01-15T12:00:00Z');
    expect(getRelativeOffsetMinutes(d, 'Europe/London', 'America/New_York')).toBe(300);
    expect(getRelativeOffsetMinutes(d, 'Asia/Kolkata', 'Europe/London')).toBe(330);
  });
});

describe('dayDelta', () => {
  it('reports tomorrow / yesterday across the date line', () => {
    const d = new Date('2026-01-15T20:00:00Z'); // 12:00 LA, 05:00 next day Tokyo
    expect(dayDelta(d, 'Asia/Tokyo', 'America/Los_Angeles')).toBe(1);
    expect(dayDelta(d, 'America/Los_Angeles', 'Asia/Tokyo')).toBe(-1);
    expect(dayDelta(d, 'Europe/London', 'Europe/London')).toBe(0);
  });

  it('labels deltas', () => {
    expect(formatDayDelta(0)).toBeNull();
    expect(formatDayDelta(1)).toBe('Tomorrow');
    expect(formatDayDelta(-1)).toBe('Yesterday');
  });
});

describe('misc helpers', () => {
  it('detects daytime', () => {
    const d = new Date('2026-01-15T12:00:00Z');
    expect(isDaytime(d, 'Europe/London')).toBe(true); // 12:00
    expect(isDaytime(d, 'Asia/Tokyo')).toBe(false); // 21:00
  });

  it('formats 12h and 24h', () => {
    const d = new Date('2026-01-15T15:05:00Z');
    expect(formatTime(d, 'UTC', false)).toBe('15:05');
    expect(formatTime(d, 'UTC', true)).toMatch(/^3:05\sPM$/);
    expect(formatTime(new Date('2026-01-15T00:07:00Z'), 'UTC', false)).toBe('00:07');
  });

  it('validates and lists zones', () => {
    expect(isValidTimeZone('Europe/Berlin')).toBe(true);
    expect(isValidTimeZone('Mars/Olympus')).toBe(false);
    expect(isValidTimeZone('')).toBe(false);
    expect(listTimeZones()).toContain('UTC');
    expect(listTimeZones()).toContain('America/Los_Angeles');
  });

  it('derives city names', () => {
    expect(cityFromTimeZone('America/Los_Angeles')).toBe('Los Angeles');
    expect(cityFromTimeZone('America/Argentina/Buenos_Aires')).toBe('Buenos Aires');
  });
});

describe('card helpers', () => {
  const d = new Date('2026-12-03T17:33:00Z'); // 12:33 New York

  it('uses a fixed 07:00-18:00 daylight window', () => {
    expect(isDaytime(new Date('2026-12-03T06:59:00Z'), 'UTC')).toBe(false);
    expect(isDaytime(new Date('2026-12-03T07:00:00Z'), 'UTC')).toBe(true);
    expect(isDaytime(new Date('2026-12-03T17:59:00Z'), 'UTC')).toBe(true);
    expect(isDaytime(new Date('2026-12-03T18:00:00Z'), 'UTC')).toBe(false);
  });

  it('places now on the 24h track', () => {
    expect(dayFraction(new Date('2026-12-03T12:00:00Z'), 'UTC')).toBe(0.5);
    expect(dayFraction(new Date('2026-12-03T00:00:00Z'), 'UTC')).toBe(0);
  });

  it('splits time and AM/PM', () => {
    expect(getTimeParts(d, 'Pacific/Honolulu', true)).toEqual({time: '7:33', period: 'AM'});
    expect(getTimeParts(d, 'America/New_York', true)).toEqual({time: '12:33', period: 'PM'});
    expect(getTimeParts(d, 'America/New_York', false)).toEqual({time: '12:33', period: ''});
  });

  it('formats short dates like the mockup', () => {
    expect(formatShortDate(d, 'America/Los_Angeles')).toBe('Thu Dec 3');
    expect(formatShortDate(d, 'Asia/Tokyo')).toBe('Fri Dec 4');
  });

  it('gives readable zone abbreviations', () => {
    expect(getTzAbbreviation(d, 'Pacific/Honolulu')).toBe('HST');
    expect(getTzAbbreviation(d, 'America/Los_Angeles')).toBe('PST');
    expect(getTzAbbreviation(d, 'America/New_York')).toBe('EST');
    expect(getTzAbbreviation(d, 'Asia/Tokyo')).toBe('JST');
    expect(getTzAbbreviation(new Date('2026-07-01T12:00:00Z'), 'Europe/London')).toBe('BST');
    expect(getTzAbbreviation(d, 'Europe/Paris')).toBe('CET');
  });
});
