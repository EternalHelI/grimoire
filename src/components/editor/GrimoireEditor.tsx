'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import { AutoFocusPlugin } from '@lexical/react/LexicalAutoFocusPlugin';
import { MarkdownShortcutPlugin } from '@lexical/react/LexicalMarkdownShortcutPlugin';
import LexicalErrorBoundary from '@lexical/react/LexicalErrorBoundary';
import { TRANSFORMERS } from '@lexical/markdown';
import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { ListItemNode, ListNode } from '@lexical/list';
import { LinkNode } from '@lexical/link';
import { CodeHighlightNode, CodeNode } from '@lexical/code';

import { lexicalTheme } from './LexicalTheme';
import Toolbar from './Toolbar';
import SettingsMenu from './SettingsMenu';
import StatusPill from './ui/StatusPill';
import InitialLoadPlugin from './plugins/InitialLoadPlugin';
import AutoSavePlugin from './plugins/AutoSavePlugin';

import { EditorUiProvider, StatusInfo } from './ui/EditorContext';
import { DEFAULTS, STORAGE_KEYS } from '@/lib/constants';
import { safeGetItem, safeSetItem } from '@/lib/storage';
import { applyTheme, readTheme, writeTheme, type ThemeMode } from '@/lib/theme';
import { readFontFamily, readFontSize, writeFontFamily, writeFontSize } from '@/lib/fonts';

function readDocName(): string {
  return safeGetItem(STORAGE_KEYS.docName) || DEFAULTS.docName;
}

export default function GrimoireEditor() {
  const [hydrated, setHydrated] = useState(false);

  const [docName, setDocName] = useState(readDocName);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(docName);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [theme, setThemeState] = useState<ThemeMode>(readTheme);
  const [fontFamily, setFontFamilyState] = useState(readFontFamily);
  const [fontSize, setFontSizeState] = useState(readFontSize);

  const [status, setStatus] = useState<StatusInfo>({ state: 'ready' });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    safeSetItem(STORAGE_KEYS.docName, docName);
  }, [docName]);

  useEffect(() => {
    writeFontFamily(fontFamily);
  }, [fontFamily]);

  useEffect(() => {
    writeFontSize(fontSize);
  }, [fontSize]);

  useEffect(() => {
    if (!editingName) return;
    // Focus on next tick after the input appears.
    const t = window.setTimeout(() => {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }, 0);
    return () => window.clearTimeout(t);
  }, [editingName]);

  const uiValue = useMemo(
    () => ({
      docName,
      setDocName,
      theme,
      setTheme: (v: ThemeMode) => {
        setThemeState(v);
        writeTheme(v);
      },
      fontFamily,
      setFontFamily: setFontFamilyState,
      fontSize,
      setFontSize: setFontSizeState,
      status,
      setStatus,
      hydrated
    }),
    [docName, theme, fontFamily, fontSize, status, hydrated]
  );

  const initialConfig = useMemo(
    () => ({
      namespace: 'grimoire',
      theme: lexicalTheme,
      nodes: [HeadingNode, QuoteNode, ListNode, ListItemNode, LinkNode, CodeNode, CodeHighlightNode],
      onError(error: Error) {
        // Keep the editor usable even if a plugin fails.
        console.error(error);
      }
    }),
    []
  );

  return (
    <EditorUiProvider value={uiValue}>
      <LexicalComposer initialConfig={initialConfig}>
        <div className="grimoireShell">
          <header className="topbar">
            <div className="brand">
              <div className="logo" aria-label="Grimoire">
                G
              </div>
              <div className="docTitleWrap">
                {editingName ? (
                  <input
                    ref={nameInputRef}
                    className="docTitleInput"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onBlur={() => {
                      const next = draftName.trim() || DEFAULTS.docName;
                      setDocName(next);
                      setDraftName(next);
                      setEditingName(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        (e.target as HTMLInputElement).blur();
                      }
                      if (e.key === 'Escape') {
                        setDraftName(docName);
                        setEditingName(false);
                      }
                    }}
                    aria-label="Document name"
                  />
                ) : (
                  <div
                    className="docTitle"
                    onDoubleClick={() => {
                      setDraftName(docName);
                      setEditingName(true);
                    }}
                    title="Double-click to rename"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setDraftName(docName);
                        setEditingName(true);
                      }
                    }}
                  >
                    {docName}
                  </div>
                )}
                <div className="docLabel">Document</div>
              </div>
            </div>

            <div className="topActions">
              <StatusPill />
              <Toolbar />
              <SettingsMenu />
            </div>
          </header>

          <main className="editorArea">
            <section className="editorSurface">
              <RichTextPlugin
                contentEditable={
                  <ContentEditable
                    className="editorInput"
                    style={{ fontFamily, fontSize: `${fontSize}px` }}
                  />
                }
                placeholder={<div className="editorPlaceholder">Start writing…</div>}
                ErrorBoundary={LexicalErrorBoundary}
              />
              <HistoryPlugin />
              <ListPlugin />
              <LinkPlugin />
              <AutoFocusPlugin />
              <MarkdownShortcutPlugin transformers={TRANSFORMERS} />

              <InitialLoadPlugin onHydrated={() => setHydrated(true)} />
              <AutoSavePlugin enabled={hydrated} />
            </section>
          </main>
        </div>
      </LexicalComposer>
    </EditorUiProvider>
  );
}
