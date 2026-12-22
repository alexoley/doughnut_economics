import { useEffect, useState } from 'react';

/** A value that settles before it is read out, so a slider sweep or a burst of clicks is announced once. */
export function useSettled<T>(value: T, ms = 700): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setSettled(value), ms);
    return () => window.clearTimeout(id);
  }, [value, ms]);
  return settled;
}
