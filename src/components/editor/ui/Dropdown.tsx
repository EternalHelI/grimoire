'use client';

import React, { useEffect, useId, useRef, useState } from 'react';

export default function Dropdown({
  button,
  children,
  minWidth,
}: {
  button: (args: { open: boolean }) => React.ReactNode;
  children: (args: { close: () => void }) => React.ReactNode;
  minWidth?: number;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocMouseDown = (e: MouseEvent) => {
      const el = wrapRef.current;
      if (!el) return;
      if (e.target instanceof Node && el.contains(e.target)) return;
      setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="dropdown" ref={wrapRef}>
      <div
        role="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        {button({ open })}
      </div>
      {open && (
        <div className="dropdownMenu" id={id} style={minWidth ? { minWidth } : undefined} role="menu">
          {children({ close: () => setOpen(false) })}
        </div>
      )}
    </div>
  );
}
