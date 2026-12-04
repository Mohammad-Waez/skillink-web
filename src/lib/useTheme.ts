import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'skillink.theme';
type Theme = 'light' | 'dark';

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

/**
 * Optional dark mode. Light is the default. The <html> class is the single source of truth,
 * so every ThemeToggle on screen stays in sync. The choice is saved in localStorage.
 */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme, (): Theme => 'light');

  const toggle = useCallback(() => {
    const next: Theme = getTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures.
    }
    listeners.forEach((listener) => listener());
  }, []);

  return { theme, toggle };
}
