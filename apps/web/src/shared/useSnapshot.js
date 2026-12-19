import { useCallback, useEffect, useRef, useState } from 'react';
import { vietnamDay } from './dateUtils';

// A refresh on focus or Vietnam day rollover must never overwrite a newer response.
export function useRefreshOnFocus(refresh, paused = false) {
  const latest = useRef(refresh);
  latest.current = refresh;
  const day = useRef(vietnamDay());
  useEffect(() => {
    if (paused) return;
    function update() {
      day.current = vietnamDay();
      latest.current();
    }
    function checkDay() {
      if (!document.hidden && day.current !== vietnamDay()) update();
    }
    checkDay();
    const timer = window.setInterval(checkDay, 30000);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', update);
    };
  }, [paused]);
}

// Keep independent sections usable when one of the requests fails.
export function useSnapshot(sources, paused) {
  const [data, setData] = useState(null);
  const sequence = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++sequence.current;
    const entries = Object.entries(sources);
    const results = await Promise.allSettled(entries.map(([, read]) => read()));
    if (current !== sequence.current) return;
    const next = { errors: {} };
    results.forEach((result, i) => {
      const name = entries[i][0];
      if (result.status === 'fulfilled') next[name] = result.value;
      else next.errors[name] = result.reason.message;
    });
    setData(next);
  }, [sources]);
  useEffect(() => {
    refresh();
    return () => { sequence.current++; };
  }, [refresh]);
  useRefreshOnFocus(refresh, paused);
  return [data, refresh];
}
