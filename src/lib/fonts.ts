import { DEFAULTS, STORAGE_KEYS } from './constants';
import { safeGetItem, safeSetItem } from './storage';

export type FontOption = {
  id: string;
  label: string;
  css: string;
};

export const FONT_OPTIONS: FontOption[] = [
  {
    id: 'inter',
    label: 'Inter',
    css: DEFAULTS.fontFamily
  },
  {
    id: 'system',
    label: 'System',
    css: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial'
  },
  {
    id: 'serif',
    label: 'Serif',
    css: 'ui-serif, Georgia, Cambria, Times New Roman, Times'
  },
  {
    id: 'mono',
    label: 'Mono',
    css: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace'
  }
];

export function readFontFamily(): string {
  return safeGetItem(STORAGE_KEYS.fontFamily) || DEFAULTS.fontFamily;
}

export function writeFontFamily(css: string) {
  safeSetItem(STORAGE_KEYS.fontFamily, css);
}

export function readFontSize(): number {
  const raw = safeGetItem(STORAGE_KEYS.fontSize);
  const n = raw ? Number(raw) : NaN;
  if (Number.isFinite(n) && n >= 10 && n <= 36) return n;
  return DEFAULTS.fontSize;
}

export function writeFontSize(size: number) {
  safeSetItem(STORAGE_KEYS.fontSize, String(size));
}

export const FONT_SIZE_OPTIONS = [12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 32, 36];
