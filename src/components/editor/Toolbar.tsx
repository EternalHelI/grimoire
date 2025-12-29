'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Text,
  Underline,
  Undo2
} from 'lucide-react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_CRITICAL,
  FORMAT_ELEMENT_COMMAND,
  FORMAT_TEXT_COMMAND,
  REDO_COMMAND,
  SELECTION_CHANGE_COMMAND,
  UNDO_COMMAND
} from 'lexical';
import { $isHeadingNode, $isQuoteNode } from '@lexical/rich-text';
import {
  $isListNode,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  REMOVE_LIST_COMMAND
} from '@lexical/list';
import { $isLinkNode, TOGGLE_LINK_COMMAND } from '@lexical/link';
import { mergeRegister } from '@lexical/utils';
import { $patchStyleText } from '@lexical/selection';
import { FONT_OPTIONS, FONT_SIZE_OPTIONS } from '@/lib/fonts';
import Dropdown from './ui/Dropdown';
import { useEditorUi } from './ui/EditorContext';

function sanitizeUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed, window.location.origin);
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.toString();
    return null;
  } catch {
    return null;
  }
}

export default function Toolbar() {
  const [editor] = useLexicalComposerContext();
  const { fontFamily, setFontFamily, fontSize, setFontSize } = useEditorUi();

  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrike, setIsStrike] = useState(false);
  const [isCode, setIsCode] = useState(false);
  const [isLink, setIsLink] = useState(false);
  const [blockType, setBlockType] = useState<'p' | 'h1' | 'h2' | 'quote' | 'ul' | 'ol'>('p');

  const updateToolbar = useCallback(() => {
    const selection = $getSelection();
    if (!$isRangeSelection(selection)) return;

    setIsBold(selection.hasFormat('bold'));
    setIsItalic(selection.hasFormat('italic'));
    setIsUnderline(selection.hasFormat('underline'));
    setIsStrike(selection.hasFormat('strikethrough'));
    setIsCode(selection.hasFormat('code'));

    const node = selection.anchor.getNode();
    const parent = node.getParent();
    setIsLink($isLinkNode(node) || (parent ? $isLinkNode(parent) : false));

    const topLevel = node.getTopLevelElementOrThrow();

    if ($isHeadingNode(topLevel)) {
      setBlockType(topLevel.getTag() === 'h1' ? 'h1' : 'h2');
      return;
    }

    if ($isQuoteNode(topLevel)) {
      setBlockType('quote');
      return;
    }

    if ($isListNode(topLevel)) {
      const listType = topLevel.getListType();
      setBlockType(listType === 'number' ? 'ol' : 'ul');
      return;
    }

    setBlockType('p');
  }, []);

  useEffect(() => {
    return mergeRegister(
      editor.registerUpdateListener(({ editorState }) => {
        editorState.read(() => updateToolbar());
      }),
      editor.registerCommand(
        SELECTION_CHANGE_COMMAND,
        () => {
          editor.getEditorState().read(() => updateToolbar());
          return false;
        },
        COMMAND_PRIORITY_CRITICAL
      )
    );
  }, [editor, updateToolbar]);

  const setSelectionStyle = useCallback(
    (styles: Record<string, string>) => {
      editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          $patchStyleText(selection, styles);
        }
      });
    },
    [editor]
  );

  const fontLabel = useMemo(() => {
    const found = FONT_OPTIONS.find((f) => f.css === fontFamily);
    return found?.label ?? 'Font';
  }, [fontFamily]);

  return (
    <div className="actionGroup" aria-label="Editor toolbar">
      <button
        className="iconBtn"
        onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
        title="Undo"
        aria-label="Undo"
        type="button"
      >
        <Undo2 size={18} />
      </button>
      <button
        className="iconBtn"
        onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
        title="Redo"
        aria-label="Redo"
        type="button"
      >
        <Redo2 size={18} />
      </button>

      <div className="divider" />

      <Dropdown
        minWidth={210}
        button={({ open }) => (
          <button className="dropdownBtn" type="button" aria-label="Block type">
            {blockType === 'p' && (
              <>
                <Text size={18} /> <span className="dropdownLabel">Paragraph</span>
              </>
            )}
            {blockType === 'h1' && (
              <>
                <Heading1 size={18} /> <span className="dropdownLabel">Heading 1</span>
              </>
            )}
            {blockType === 'h2' && (
              <>
                <Heading2 size={18} /> <span className="dropdownLabel">Heading 2</span>
              </>
            )}
            {blockType === 'quote' && (
              <>
                <Quote size={18} /> <span className="dropdownLabel">Quote</span>
              </>
            )}
            {blockType === 'ul' && (
              <>
                <List size={18} /> <span className="dropdownLabel">Bulleted</span>
              </>
            )}
            {blockType === 'ol' && (
              <>
                <ListOrdered size={18} /> <span className="dropdownLabel">Numbered</span>
              </>
            )}
            <span className="chev" aria-hidden="true">
              {open ? '▴' : '▾'}
            </span>
          </button>
        )}
      >
        {({ close }) => (
          <>
            <button
              className="menuItem"
              type="button"
              onClick={() => {
                editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'paragraph');
                close();
              }}
            >
              <Text size={16} /> Paragraph
            </button>
            <button
              className="menuItem"
              type="button"
              onClick={() => {
                editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'h1');
                close();
              }}
            >
              <Heading1 size={16} /> Heading 1
            </button>
            <button
              className="menuItem"
              type="button"
              onClick={() => {
                editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'h2');
                close();
              }}
            >
              <Heading2 size={16} /> Heading 2
            </button>
            <button
              className="menuItem"
              type="button"
              onClick={() => {
                editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'quote');
                close();
              }}
            >
              <Quote size={16} /> Quote
            </button>
            <div className="menuDivider" />
            <button
              className="menuItem"
              type="button"
              onClick={() => {
                editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
                close();
              }}
            >
              <List size={16} /> Bulleted list
            </button>
            <button
              className="menuItem"
              type="button"
              onClick={() => {
                editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
                close();
              }}
            >
              <ListOrdered size={16} /> Numbered list
            </button>
            <button
              className="menuItem"
              type="button"
              onClick={() => {
                editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
                close();
              }}
            >
              <RemoveFormatting size={16} /> Remove list
            </button>
          </>
        )}
      </Dropdown>

      <Dropdown
        minWidth={170}
        button={({ open }) => (
          <button className="dropdownBtn" type="button" aria-label="Font">
            <span className="dropdownLabel">{fontLabel}</span>
            <span className="chev" aria-hidden="true">
              {open ? '▴' : '▾'}
            </span>
          </button>
        )}
      >
        {({ close }) => (
          <>
            {FONT_OPTIONS.map((f) => (
              <button
                className="menuItem"
                type="button"
                key={f.id}
                onClick={() => {
                  setFontFamily(f.css);
                  setSelectionStyle({ 'font-family': f.css });
                  close();
                }}
              >
                <span style={{ fontFamily: f.css }}>{f.label}</span>
              </button>
            ))}
          </>
        )}
      </Dropdown>

      <Dropdown
        minWidth={120}
        button={({ open }) => (
          <button className="dropdownBtn" type="button" aria-label="Font size">
            <span className="dropdownLabel">{fontSize}px</span>
            <span className="chev" aria-hidden="true">
              {open ? '▴' : '▾'}
            </span>
          </button>
        )}
      >
        {({ close }) => (
          <>
            {FONT_SIZE_OPTIONS.map((size) => (
              <button
                className="menuItem"
                type="button"
                key={size}
                onClick={() => {
                  setFontSize(size);
                  setSelectionStyle({ 'font-size': `${size}px` });
                  close();
                }}
              >
                {size}px
              </button>
            ))}
          </>
        )}
      </Dropdown>

      <div className="divider" />

      <button
        className="iconBtn"
        type="button"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}
        aria-pressed={isBold}
        title="Bold"
      >
        <Bold size={18} />
      </button>
      <button
        className="iconBtn"
        type="button"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}
        aria-pressed={isItalic}
        title="Italic"
      >
        <Italic size={18} />
      </button>
      <button
        className="iconBtn"
        type="button"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')}
        aria-pressed={isUnderline}
        title="Underline"
      >
        <Underline size={18} />
      </button>
      <button
        className="iconBtn"
        type="button"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough')}
        aria-pressed={isStrike}
        title="Strikethrough"
      >
        <Strikethrough size={18} />
      </button>
      <button
        className="iconBtn"
        type="button"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'code')}
        aria-pressed={isCode}
        title="Inline code"
      >
        <Code size={18} />
      </button>

      <button
        className="iconBtn"
        type="button"
        onClick={() => {
          if (isLink) {
            editor.dispatchCommand(TOGGLE_LINK_COMMAND, null);
            return;
          }
          const raw = window.prompt('Enter URL (https://...)');
          if (!raw) return;
          const url = sanitizeUrl(raw);
          if (!url) {
            window.alert('Invalid URL. Use http(s)://');
            return;
          }
          editor.dispatchCommand(TOGGLE_LINK_COMMAND, url);
        }}
        aria-pressed={isLink}
        title={isLink ? 'Unlink' : 'Link'}
      >
        <LinkIcon size={18} />
      </button>
    </div>
  );
}
