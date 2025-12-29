import { DEFAULTS, STORAGE_KEYS } from './constants';
import { safeGetItem, safeSetItem } from './storage';

export type ThemeMode = 'light' | 'dark';

export function readTheme(): ThemeMode {
  const t = safeGetItem(STORAGE_KEYS.theme);
  if (t === 'light' || t === 'dark') return t;
  return DEFAULTS.theme;
}

export function writeTheme(mode: ThemeMode) {
  safeSetItem(STORAGE_KEYS.theme, mode);
}

export function applyTheme(mode: ThemeMode) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', mode);
}
