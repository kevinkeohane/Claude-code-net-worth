"use client";

import { useState } from "react";

export function TickerSettings({
  symbols,
  onChange,
}: {
  symbols: string[];
  onChange: (s: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(symbols.join(", "));

  function save() {
    const next = text
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    onChange(next);
    setOpen(false);
  }

  return (
    <div className="relative">
      <button
        onClick={() => {
          setText(symbols.join(", "));
          setOpen((v) => !v);
        }}
        className="rounded bg-panel2 px-3 py-1.5 text-sm hover:bg-border"
      >
        Tickers
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-80 rounded-lg border border-border bg-panel p-3 shadow-xl">
          <div className="mb-2 text-xs text-muted">
            Comma-separated Yahoo symbols. Use <code>^GSPC</code> for indices, <code>.AX</code>{" "}
            suffix for ASX.
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            className="w-full rounded bg-panel2 px-2 py-1.5 font-mono text-sm outline-none focus:ring-1 focus:ring-accent2"
          />
          <div className="mt-2 flex justify-end gap-2">
            <button
              onClick={() => setOpen(false)}
              className="rounded px-3 py-1 text-sm text-muted hover:text-text"
            >
              Cancel
            </button>
            <button
              onClick={save}
              className="rounded bg-accent px-3 py-1 text-sm font-medium text-bg hover:opacity-90"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
