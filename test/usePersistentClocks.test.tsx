import {act, renderHook} from '@testing-library/react';
import {beforeEach, describe, expect, it} from 'vitest';
import {usePersistentClocks} from '../src/theme/WorldClock/usePersistentClocks';

const KEY = 'test-world-clock';
const defaults = [
  {label: 'SD-DC1 (San Diego)', timeZone: 'America/Los_Angeles'},
  {label: 'London', timeZone: 'Europe/London'},
];

function setup(allowUserEdits = true) {
  return renderHook(() =>
    usePersistentClocks({defaults, defaultHour12: false, storageKey: KEY, allowUserEdits}),
  );
}

describe('usePersistentClocks', () => {
  beforeEach(() => localStorage.clear());

  it('uses site defaults and writes nothing until the visitor changes something', () => {
    const {result} = setup();
    expect(result.current.clocks.map((c) => c.label)).toEqual(['SD-DC1 (San Diego)', 'London']);
    expect(result.current.hour12).toBe(false);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('persists edits and restores them on the next mount', () => {
    const first = setup();
    act(() => first.result.current.addClock({label: 'Tokyo', timeZone: 'Asia/Tokyo'}));
    act(() => first.result.current.renameClock('default-1', 'LON-DC2'));
    act(() => first.result.current.moveClock('default-1', -1));
    act(() => first.result.current.removeClock('default-0'));
    act(() => first.result.current.setHour12(true));
    first.unmount();

    const second = setup();
    expect(second.result.current.clocks.map((c) => c.label)).toEqual(['LON-DC2', 'Tokyo']);
    expect(second.result.current.hour12).toBe(true);
    expect(second.result.current.isCustomized).toBe(true);

    act(() => second.result.current.resetToDefaults());
    expect(second.result.current.clocks.map((c) => c.label)).toEqual(['SD-DC1 (San Diego)', 'London']);
    expect(second.result.current.hour12).toBe(true); // format preference survives reset
  });

  it('recovers from corrupt storage', () => {
    localStorage.setItem(KEY, '{broken');
    const {result} = setup();
    expect(result.current.clocks).toHaveLength(2);
  });

  it('ignores clock edits when allowUserEdits is false', () => {
    const {result} = setup(false);
    act(() => result.current.addClock({label: 'Tokyo', timeZone: 'Asia/Tokyo'}));
    expect(result.current.clocks).toHaveLength(2);
  });
});
