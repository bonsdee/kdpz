import { useEffect, useRef } from 'react';
import { hasFinePointer, prefersReducedMotion } from '../motion.js';

/**
 * Tilts an element toward the mouse like a card in your hand, and moves a holo glare with it.
 * Writes CSS variables (--rx, --ry, --mx, --my, --gx) — the look lives in styles.css (.tilt).
 */
export default function useTilt(maxDeg = 8) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasFinePointer() || prefersReducedMotion()) return undefined;
    let raf = 0;

    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width; // 0..1
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', `${(x - 0.5) * 2 * maxDeg}deg`);
        el.style.setProperty('--rx', `${(0.5 - y) * 2 * maxDeg}deg`);
        el.style.setProperty('--mx', `${x * 100}%`);
        el.style.setProperty('--my', `${y * 100}%`);
        el.style.setProperty('--gx', `${x * 100}%`);
        el.classList.add('is-tilting');
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      el.classList.remove('is-tilting');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [maxDeg]);

  return ref;
}
