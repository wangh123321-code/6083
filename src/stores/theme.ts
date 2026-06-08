import { writable } from 'svelte/store';
import type { ThemeState } from '../types';

const STORAGE_KEY = 'running_club_theme';

function getInitialState(): ThemeState {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return { isDark: prefersDark };
  }
  return { isDark: false };
}

const initialState = getInitialState();

export const theme = writable<ThemeState>(initialState);

if (typeof window !== 'undefined') {
  theme.subscribe((value) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    if (value.isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  });
}

export function toggleTheme() {
  theme.update((state) => ({ isDark: !state.isDark }));
}
