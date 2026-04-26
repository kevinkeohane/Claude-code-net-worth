"use client";

import { useState } from "react";
import { Category, Item, Snapshot, SnapshotItem } from "@/lib/types";
import { computeTotals } from "@/lib/computations";
import { uid } from "@/lib/storage";
import { formatAUD, shortDate } from "@/lib/format";

interface Props {
  categories: Category[];
  items: Item[];
  snapshots: Snapshot[];
  onChange: (snapshots: Snapshot[]) => void;
}

export function SnapshotPanel({ categories, items, snapshots, onChange }: Props) {
  const [label, setLabel] = useState("");

  function takeSnapshot() {
    const catName: Record<string, string> = {};
    for (const c of categories) catName[c.id] = c.name;
    const snapItems: SnapshotItem[] = items.map((it) => ({
      id: it.id,
      name: it.name,
      categoryId: it.categoryId,
      categoryName: catName[it.categoryId] ?? "Uncategorised",
      value: it.value,
      flags: [...it.flags],
    }));
    const totals = computeTotals(items);
    const snap: Snapshot = {
      id: uid(),
      date: new Date().toISOString(),
      label: label.trim() || undefined,
      items: snapItems,
      totals,
    };
    onChange([...snapshots, snap]);
    setLabel("");
  }

  function deleteSnap(id: string) {
    if (!confirm("Delete this snapshot?")) return;
    onChange(snapshots.filter((s) => s.id !== id));
  }

  const sorted = [...snapshots].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="rounded-lg border border-border bg-panel">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="text-base font-semibold">Snapshots</h3>
        <span className="text-xs text-muted">{snapshots.length} taken</span>
      </div>
      <div className="flex items-center gap-2 px-4 py-3">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Optional label (e.g. April 2026)"
          className="flex-1 rounded bg-panel2 px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-accent2"
        />
        <button
          onClick={takeSnapshot}
          className="rounded bg-accent px-3 py-1.5 text-sm font-medium text-bg hover:opacity-90"
        >
          Take snapshot
        </button>
      </div>
      {sorted.length > 0 && (
        <div className="max-h-72 overflow-y-auto border-t border-border">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-panel text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-2 text-left">Date</th>
                <th className="px-4 py-2 text-left">Label</th>
                <th className="px-4 py-2 text-right">Net Worth</th>
                <th className="px-4 py-2 text-right">Liquid</th>
                <th className="px-2 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((s) => (
                <tr key={s.id} className="border-t border-border">
                  <td className="px-4 py-2 font-mono text-xs">{shortDate(s.date)}</td>
                  <td className="px-4 py-2">{s.label ?? "—"}</td>
                  <td className="px-4 py-2 text-right font-mono">
                    {formatAUD(s.totals.netWorth)}
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-muted">
                    {formatAUD(s.totals.totalLiquid)}
                  </td>
                  <td className="px-2 py-2 text-right">
                    <button
                      onClick={() => deleteSnap(s.id)}
                      className="text-muted hover:text-danger"
                      title="Delete snapshot"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
