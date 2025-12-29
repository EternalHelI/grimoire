'use client';

import React, { useMemo } from 'react';
import { Check, Cloud, CloudOff, Loader2, Sparkles } from 'lucide-react';
import { useEditorUi } from './EditorContext';

function fmtTime(ts?: number) {
  if (!ts) return null;
  try {
    return new Date(ts).toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return null;
  }
}

export default function StatusPill() {
  const { status } = useEditorUi();
  const time = useMemo(() => fmtTime(status.lastSavedAt), [status.lastSavedAt]);

  const { label, icon } = (() => {
    switch (status.state) {
      case 'ready':
        return { label: 'Ready', icon: <Sparkles size={16} /> };
      case 'unsaved':
        return { label: 'Unsaved', icon: <CloudOff size={16} /> };
      case 'saving':
        return { label: 'Saving', icon: <Loader2 size={16} className="spin" /> };
      case 'saved':
        return { label: time ? `Saved ${time}` : 'Saved', icon: <Check size={16} /> };
      case 'error':
        return { label: 'Save error', icon: <CloudOff size={16} /> };
      default:
        return { label: 'Ready', icon: <Cloud size={16} /> };
    }
  })();

  return (
    <div className={`statusPill status-${status.state}`} title={label} aria-live="polite">
      <span className="statusDot" aria-hidden="true" />
      <span className="statusIcon" aria-hidden="true">
        {icon}
      </span>
      <span className="statusText">{label}</span>
    </div>
  );
}
