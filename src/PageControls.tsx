import { useEffect, useState, useSyncExternalStore } from 'react';

type Mode = 'system' | 'light' | 'dark';
declare global {
  interface Window { dockdockTheme: { getMode: () => Mode; cycle: () => void }; }
}
const names = { system: 'System', light: 'Light', dark: 'Dark' };
const next: Record<Mode, Mode> = { system: 'light', light: 'dark', dark: 'system' };
const eventName = 'dockdock-theme-change';
function subscribe(callback: () => void) {
  window.addEventListener(eventName, callback);
  return () => window.removeEventListener(eventName, callback);
}

export function ThemeControl() {
  const mode = useSyncExternalStore(subscribe, window.dockdockTheme.getMode);
  const label = `Theme: ${names[mode]}. Switch to ${names[next[mode]]}`;
  return <button type="button" className="icon-button theme-control" aria-label={label} title={label} onClick={window.dockdockTheme.cycle}>
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {mode === 'system' ? <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M12 17v3m-4 0h8" /></> : mode === 'light' ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></> : <path d="M20.5 15A8.5 8.5 0 0 1 9 3.5 8.5 8.5 0 1 0 20.5 15Z" />}
    </svg>
  </button>;
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 420);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return <button type="button" className="icon-button back-to-top" hidden={!visible} aria-label="Back to top" title="Back to top" onClick={() => {
    document.getElementById('top')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }}>
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" /></svg>
  </button>;
}
