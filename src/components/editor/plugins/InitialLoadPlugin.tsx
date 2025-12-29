'use client';

import { useEffect } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { STORAGE_KEYS } from '@/lib/constants';
import { safeGetItem, safeJsonParse } from '@/lib/storage';
import { useEditorUi } from '../ui/EditorContext';

type Meta = { lastSavedAt?: number };

export default function InitialLoadPlugin({ onHydrated }: { onHydrated: () => void }) {
  const [editor] = useLexicalComposerContext();
  const { setStatus } = useEditorUi();

  useEffect(() => {
    const stored = safeGetItem(STORAGE_KEYS.editorState);
    if (stored) {
      try {
        const parsed = editor.parseEditorState(stored);
        editor.setEditorState(parsed);
      } catch {
        // ignore
      }
    }

    const meta = safeJsonParse<Meta>(safeGetItem(STORAGE_KEYS.editorMeta));
    if (meta?.lastSavedAt) {
      setStatus({ state: 'saved', lastSavedAt: meta.lastSavedAt });
    } else {
      setStatus({ state: 'ready', lastSavedAt: undefined });
    }

    onHydrated();
  }, [editor, onHydrated, setStatus]);

  return null;
}
