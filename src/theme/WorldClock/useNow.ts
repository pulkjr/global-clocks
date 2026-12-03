import {useEffect, useState} from 'react';

/**
 * Current time, re-rendered at each minute boundary while `active`.
 * Paused when inactive or when the tab is hidden.
 */
export function useNow(active: boolean): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!active) return undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      const current = new Date();
      setNow(current);
      const msToNextMinute =
        60000 - (current.getSeconds() * 1000 + current.getMilliseconds()) + 20;
      timer = setTimeout(schedule, msToNextMinute);
    };
    const onVisibility = () => {
      if (timer) clearTimeout(timer);
      if (document.visibilityState === 'visible') schedule();
    };

    schedule();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [active]);

  return now;
}
