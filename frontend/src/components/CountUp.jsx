import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../motion.js';

/** Counts a number up from zero (ease-out) — used for the price index values. */
export default function CountUp({ value, format = (n) => n, duration = 1400, delay = 300 }) {
  const target = Number(value) || 0;
  const [n, setN] = useState(() => (prefersReducedMotion() ? target : 0));

  useEffect(() => {
    if (prefersReducedMotion()) {
      setN(target);
      return undefined;
    }
    let raf;
    let start;
    const tick = (t) => {
      if (start === undefined) start = t + delay;
      const p = Math.max(0, Math.min(1, (t - start) / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      setN(p < 1 ? Math.round(target * eased) : target);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, delay]);

  return <>{format(n)}</>;
}
