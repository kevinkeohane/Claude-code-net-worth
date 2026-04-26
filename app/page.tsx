"use client";

import { useEffect, useMemo, useState } from "react";
import { AppState, Category, Item, Snapshot } from "@/lib/types";
import { loadState, saveState } from "@/lib/storage";
import {
  categoryConcentration,
  computeTotals,
  liquidityBreakdown,
} from "@/lib/computations";
import { formatAUD, shortDate } from "@/lib/format";
import { Ticker } from "@/components/Ticker";
import { ItemTable } from "@/components/ItemTable";
import { SnapshotPanel } from "@/components/SnapshotPanel";
import { ImportExport } from "@/components/ImportExport";
import { TickerSettings } from "@/components/TickerSettings";
import {
  ConcentrationDonut,
  NetWorthOverTimeChart,
  Sparkline,
  StackedByCategoryChart,
} from "@/components/Charts";

export default function Page() {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    setState(loadState());
  }, []);

  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted">
        Loading…
      </div>
    );
  }

  return <Dashboard state={state} setState={setState} />;
}

function Dashboard({
  state,
  setState,
}: {
  state: AppState;
  setState: (s: AppState) => void;
}) {
  const totals = useMemo(() => computeTotals(state.items), [state.items]);
  const categoryNameById = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of state.categories) m[c.id] = c.name;
    return m;
  }, [state.categories]);
  const concentration = useMemo(
    () => categoryConcentration(state.items, categoryNameById),
    [state.items, categoryNameById]
  );
  const liquidity = useMemo(() => liquidityBreakdown(state.items), [state.items]);

  const itemHistory = useMemo(() => {
    const history: Record<string, number[]> = {};
    const sorted = [...state.snapshots].sort((a, b) => a.date.localeCompare(b.date));
    for (const s of sorted) {
      for (const it of s.items) {
        if (!history[it.id]) history[it.id] = [];
        history[it.id].push(it.value);
      }
    }
    return history;
  }, [state.snapshots]);

  const latestSnapshot = useMemo(() => {
    if (state.snapshots.length === 0) return null;
    return [...state.snapshots].sort((a, b) => b.date.localeCompare(a.date))[0];
  }, [state.snapshots]);

  const monthChange = useMemo(() => {
    if (!latestSnapshot) return null;
    return totals.netWorth - latestSnapshot.totals.netWorth;
  }, [totals.netWorth, latestSnapshot]);

  const setItems = (items: Item[]) => setState({ ...state, items });
  const setCategories = (categories: Category[]) => setState({ ...state, categories });
  const setSnapshots = (snapshots: Snapshot[]) => setState({ ...state, snapshots });
  const setTickers = (tickers: string[]) => setState({ ...state, tickers });

  return (
    <main className="min-h-screen">
      <Ticker symbols={state.tickers} />

      <div className="mx-auto max-w-7xl px-4 py-6">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted">Net Worth</div>
            <div className="font-mono text-4xl font-semibold text-text">
              {formatAUD(totals.netWorth)}
            </div>
            {latestSnapshot && monthChange !== null && (
              <div className="mt-1 text-sm">
                <span
                  className={`font-mono ${
                    monthChange >= 0 ? "text-accent" : "text-danger"
                  }`}
                >
                  {monthChange >= 0 ? "▲" : "▼"} {formatAUD(Math.abs(monthChange))}
                </span>
                <span className="ml-2 text-muted">
                  vs snapshot {shortDate(latestSnapshot.date)}
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <TickerSettings symbols={state.tickers} onChange={setTickers} />
            <ImportExport state={state} onImport={setState} />
          </div>
        </header>

        <section className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Total Liquid" value={totals.totalLiquid} accent />
          <Stat label="Liquid + House" value={totals.totalLiquidPlusSellingHouse} />
          <Stat label="Assets ex Super" value={totals.totalAssetsExSuperExHouse} />
          <Stat label="Assets inc Super" value={totals.totalAssetsIncSuperExHouse} />
          <Stat label="House Value" value={totals.houseValue} muted />
          <Stat label="Mortgage" value={-totals.mortgage} muted />
          <Stat label="Home Equity" value={totals.homeEquity} muted />
          <Stat label="Super" value={totals.superTotal} muted />
        </section>

        <section className="mb-6 grid gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-panel p-4 lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-muted uppercase tracking-wide">
                Net Worth Over Time
              </h3>
              <span className="text-xs text-muted">
                {state.snapshots.length} snapshot{state.snapshots.length === 1 ? "" : "s"}
              </span>
            </div>
            <NetWorthOverTimeChart snapshots={state.snapshots} />
          </div>
          <div className="rounded-lg border border-border bg-panel p-4">
            <ConcentrationDonut data={concentration} title="Allocation by category" />
          </div>
        </section>

        <section className="mb-6 grid gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-panel p-4 lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-muted uppercase tracking-wide">
                Composition Over Time
              </h3>
            </div>
            <StackedByCategoryChart snapshots={state.snapshots} />
          </div>
          <div className="rounded-lg border border-border bg-panel p-4">
            <ConcentrationDonut data={liquidity} title="Liquid vs illiquid" />
          </div>
        </section>

        <section className="mb-6 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
              Items
            </h2>
            <ItemTable
              categories={state.categories}
              items={state.items}
              onChange={setItems}
              onCategoriesChange={setCategories}
            />
            <div className="mt-3 text-xs text-muted">
              Tip: hover the flag chips for an explanation of each. A line item with both{" "}
              <em>Debt</em> and <em>Property</em> flags (e.g. mortgage) reduces home equity but
              not liquid cash.
            </div>
            <ItemSparklines items={state.items} history={itemHistory} />
          </div>
          <aside className="space-y-4">
            <SnapshotPanel
              categories={state.categories}
              items={state.items}
              snapshots={state.snapshots}
              onChange={setSnapshots}
            />
          </aside>
        </section>

        <footer className="mt-8 border-t border-border pt-4 text-xs text-muted">
          Data is stored locally in your browser. Use Export JSON to back up.
        </footer>
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
  accent,
  muted,
}: {
  label: string;
  value: number;
  accent?: boolean;
  muted?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-3 ${
        accent ? "border-accent/30 bg-accent/5" : "border-border bg-panel"
      }`}
    >
      <div className="text-xs uppercase tracking-wide text-muted">{label}</div>
      <div
        className={`mt-1 font-mono text-lg ${
          muted ? "text-muted" : value < 0 ? "text-danger" : "text-text"
        }`}
      >
        {formatAUD(value)}
      </div>
    </div>
  );
}

function ItemSparklines({
  items,
  history,
}: {
  items: Item[];
  history: Record<string, number[]>;
}) {
  const rows = items
    .map((it) => ({ it, hist: history[it.id] ?? [] }))
    .filter((r) => r.hist.length >= 2)
    .sort((a, b) => Math.abs(b.it.value) - Math.abs(a.it.value));
  if (rows.length === 0) return null;
  return (
    <div className="mt-6 rounded-lg border border-border bg-panel">
      <div className="border-b border-border px-4 py-3 text-sm font-semibold uppercase tracking-wide text-muted">
        Per-item history
      </div>
      <table className="w-full text-sm">
        <tbody>
          {rows.map(({ it, hist }) => {
            const first = hist[0];
            const last = hist[hist.length - 1];
            const delta = last - first;
            return (
              <tr key={it.id} className="border-t border-border">
                <td className="px-4 py-2">{it.name || <span className="text-muted">(unnamed)</span>}</td>
                <td className="px-4 py-2">
                  <Sparkline values={hist} />
                </td>
                <td className="px-4 py-2 text-right font-mono">{formatAUD(it.value)}</td>
                <td
                  className={`px-4 py-2 text-right font-mono text-xs ${
                    delta >= 0 ? "text-accent" : "text-danger"
                  }`}
                >
                  {delta >= 0 ? "▲" : "▼"} {formatAUD(Math.abs(delta), { compact: true })}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
