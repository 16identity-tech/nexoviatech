'use client';

import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

export type Theme = 'light' | 'dark';
const KEY = 'nx-theme';

/** Read whatever the inline script in <head> already settled on. */
function current(): Theme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light');
  const [ready, setReady] = useState(false);

  useEffect(() => { setTheme(current()); setReady(true); }, []);

  // follow the system while the visitor hasn't chosen for themselves
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (localStorage.getItem(KEY)) return;
      const next: Theme = mq.matches ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  function flip() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch { /* private mode — fine */ }
    setTheme(next);
  }

  return (
    <button className="tn-theme" onClick={flip} aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
      {/* render both and swap with CSS so the first paint can't flicker */}
      <Sun size={18} className="tn-theme__sun" aria-hidden />
      <Moon size={18} className="tn-theme__moon" aria-hidden />
      <span className="sr-only">{ready ? theme : ''}</span>
    </button>
  );
}
