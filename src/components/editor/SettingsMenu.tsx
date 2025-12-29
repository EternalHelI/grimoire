'use client';

import React from 'react';
import { Download, Moon, Printer, RotateCcw, Settings, Sun } from 'lucide-react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $createParagraphNode, $getRoot } from 'lexical';
import { $generateHtmlFromNodes } from '@lexical/html';
import Dropdown from './ui/Dropdown';
import { useEditorUi } from './ui/EditorContext';
import { downloadTextFile } from '@/lib/download';
import { DEFAULTS, STORAGE_KEYS } from '@/lib/constants';
import { safeRemoveItem } from '@/lib/storage';

function fileSafe(name: string) {
  const base = name.trim() || DEFAULTS.docName;
  return base.replace(/[\\/:*?"<>|]/g, '_');
}

export default function SettingsMenu() {
  const [editor] = useLexicalComposerContext();
  const { docName, theme, setTheme, setStatus } = useEditorUi();

  return (
    <Dropdown
      minWidth={260}
      button={() => (
        <button className="iconBtn" type="button" aria-label="Settings" title="Settings">
          <Settings size={18} />
        </button>
      )}
    >
      {({ close }) => (
        <>
          <div className="menuTitle">Settings</div>

          <button
            className="menuItem"
            type="button"
            onClick={() => {
              window.print();
              close();
            }}
          >
            <Printer size={16} /> Print
          </button>

          <button
            className="menuItem"
            type="button"
            onClick={() => {
              const state = editor.getEditorState();
              const json = JSON.stringify(state.toJSON(), null, 2);
              downloadTextFile(`${fileSafe(docName)}.json`, json, 'application/json;charset=utf-8');
              close();
            }}
          >
            <Download size={16} /> Download JSON
          </button>

          <button
            className="menuItem"
            type="button"
            onClick={() => {
              let html = '';
              editor.getEditorState().read(() => {
                html = $generateHtmlFromNodes(editor, null);
              });
              const doc = `<!doctype html>\n<html>\n<head>\n<meta charset="utf-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1" />\n<title>${fileSafe(
                docName
              )}</title>\n</head>\n<body>${html}</body>\n</html>`;
              downloadTextFile(`${fileSafe(docName)}.html`, doc, 'text/html;charset=utf-8');
              close();
            }}
          >
            <Download size={16} /> Download HTML
          </button>

          <div className="menuDivider" />

          <button
            className="menuItem"
            type="button"
            onClick={() => {
              setTheme(theme === 'dark' ? 'light' : 'dark');
              close();
            }}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>

          <button
            className="menuItem"
            type="button"
            onClick={() => {
              editor.update(() => {
                const root = $getRoot();
                root.clear();
                root.append($createParagraphNode());
              });

              safeRemoveItem(STORAGE_KEYS.editorState);
              safeRemoveItem(STORAGE_KEYS.editorMeta);
              setStatus({ state: 'ready', lastSavedAt: undefined });
              close();
            }}
          >
            <RotateCcw size={16} /> New blank document
          </button>
        </>
      )}
    </Dropdown>
  );
}
