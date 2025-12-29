'use client';

import React, { createContext, useContext } from 'react';
import type { ThemeMode } from '@/lib/theme';

export type SaveState = 'ready' | 'unsaved' | 'saving' | 'saved' | 'error';

export type StatusInfo = {
  state: SaveState;
  lastSavedAt?: number;
};

export type EditorUiState = {
  docName: string;
  setDocName: (v: string) => void;

  theme: ThemeMode;
  setTheme: (v: ThemeMode) => void;

  fontFamily: string;
  setFontFamily: (v: string) => void;

  fontSize: number;
  setFontSize: (v: number) => void;

  status: StatusInfo;
  setStatus: (v: StatusInfo) => void;

  hydrated: boolean;
};

const Ctx = createContext<EditorUiState | null>(null);

export function useEditorUi() {
  const value = useContext(Ctx);
  if (!value) throw new Error('useEditorUi must be used within EditorUiProvider');
  return value;
}

export function EditorUiProvider({ value, children }: { value: EditorUiState; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
