import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { prefersReducedMotion } from '../motion.js';

/**
 * Light / dark theme.
 * - Until the visitor picks one, the site follows their phone or computer setting (and changes with it).
 * - Once they press the toggle, their choice is remembered on this device.
 * The theme is applied as <html data-theme="light|dark">; index.html sets it before the page draws.
 */
const ThemeContext = createContext(null);
const KEY = 'kdpz-theme';
const BG = { light: '#f7f9fd', dark: '#0a1024' };

function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function savedTheme() {
  try {
    const t = localStorage.getItem(KEY);
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}

function apply(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BG[theme]);
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || savedTheme() || systemTheme());

  useEffect(() => apply(theme), [theme]);

  // Follow the system setting while the visitor hasn't chosen.
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return undefined;
    const onChange = () => {
      if (!savedTheme()) setTheme(mq.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(KEY, next);
      } catch {
        /* private mode: still switches for this visit */
      }
      if (!prefersReducedMotion()) {
        const root = document.documentElement;
        root.classList.add('theme-anim');
        window.setTimeout(() => root.classList.remove('theme-anim'), 400);
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
