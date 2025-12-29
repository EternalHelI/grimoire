'use client';

import { useEffect, useRef } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { STORAGE_KEYS } from '@/lib/constants';
import { safeGetItem, safeSetItem } from '@/lib/storage';
import { useEditorUi } from '../ui/EditorContext';

type Meta = { lastSavedAt?: number };

export default function AutoSavePlugin({ enabled }: { enabled: boolean }) {
  const [editor] = useLexicalComposerContext();
  const { setStatus } = useEditorUi();

  const lastSavedJsonRef = useRef<string | null>(safeGetItem(STORAGE_KEYS.editorState));
  const lastSavedAtRef = useRef<number | undefined>(undefined);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    // Hydrate lastSavedAt once.
    if (lastSavedAtRef.current !== undefined) return;
    const raw = safeGetItem(STORAGE_KEYS.editorMeta);
    try {
      const meta = raw ? (JSON.parse(raw) as Meta) : null;
      if (meta?.lastSavedAt) lastSavedAtRef.current = meta.lastSavedAt;
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    return editor.registerUpdateListener(({ editorState, dirtyElements, dirtyLeaves }) => {
      // Ignore selection-only changes.
      if (dirtyElements.size === 0 && dirtyLeaves.size === 0) return;

      const nextJson = JSON.stringify(editorState.toJSON());
      if (nextJson === lastSavedJsonRef.current) return;

      setStatus({ state: 'unsaved', lastSavedAt: lastSavedAtRef.current });

      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        setStatus({ state: 'saving', lastSavedAt: lastSavedAtRef.current });

        const okState = safeSetItem(STORAGE_KEYS.editorState, nextJson);
        const now = Date.now();
        const okMeta = safeSetItem(STORAGE_KEYS.editorMeta, JSON.stringify({ lastSavedAt: now } satisfies Meta));

        if (!okState || !okMeta) {
          setStatus({ state: 'error', lastSavedAt: lastSavedAtRef.current });
          return;
        }

        lastSavedJsonRef.current = nextJson;
        lastSavedAtRef.current = now;
        setStatus({ state: 'saved', lastSavedAt: now });
      }, 650);
    });
  }, [editor, enabled, setStatus]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, []);

  return null;
}
