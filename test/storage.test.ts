import {describe, expect, it} from 'vitest';
import {EMPTY_PREFS, moveItem, parsePrefs} from '../src/theme/WorldClock/storage';

describe('parsePrefs', () => {
  it('falls back on missing, corrupt or foreign data', () => {
    expect(parsePrefs(null)).toEqual(EMPTY_PREFS);
    expect(parsePrefs('{not json')).toEqual(EMPTY_PREFS);
    expect(parsePrefs('null')).toEqual(EMPTY_PREFS);
    expect(parsePrefs(JSON.stringify({v: 99, clocks: [], hour12: true}))).toEqual(EMPTY_PREFS);
  });

  it('keeps valid entries and drops invalid ones', () => {
    const raw = JSON.stringify({
      v: 1,
      hour12: true,
      clocks: [
        {id: 'a', label: 'DC1', timeZone: 'America/Los_Angeles'},
        {id: 'b', label: 'Bad', timeZone: 'Nowhere/Land'},
        {id: 'c', label: 42, timeZone: 'UTC'},
      ],
    });
    expect(parsePrefs(raw)).toEqual({
      v: 1,
      hour12: true,
      clocks: [{id: 'a', label: 'DC1', timeZone: 'America/Los_Angeles'}],
    });
  });
});

describe('moveItem', () => {
  it('moves and ignores out-of-range moves', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
    expect(moveItem(['a', 'b', 'c'], 2, 3)).toEqual(['a', 'b', 'c']);
    expect(moveItem(['a', 'b', 'c'], 0, -1)).toEqual(['a', 'b', 'c']);
  });
});
