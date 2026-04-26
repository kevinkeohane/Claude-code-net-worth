"use client";

import { useEffect, useRef, useState } from "react";
import { formatCurrency, formatPct } from "@/lib/format";

interface Quote {
  symbol: string;
  shortName?: string;
  longName?: string;
  currency?: string;
  price: number | null;
  previousClose: number | null;
  change: number | null;
  changePct: number | null;
  marketTime: number | null;
  exchange?: string;
  error?: string;
}

const REFRESH_MS = 30_000;

const DEFAULT_LABEL: Record<string, string> = {
  "^GSPC": "S&P 500",
  AAPL: "Apple",
  MSFT: "Microsoft",
  GOOGL: "Alphabet",
  AMZN: "Amazon",
  NVDA: "Nvidia",
  META: "Meta",
  TSLA: "Tesla",
  "VTS.AX": "Vanguard US Total Mkt (ASX)",
};

export function Ticker({ symbols }: { symbols: string[] }) {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const lastSymbolsRef = useRef<string>("");

  useEffect(() => {
    if (symbols.length === 0) return;
    const sig = symbols.join(",");
    lastSymbolsRef.current = sig;

    let cancelled = false;
    async function fetchQuotes() {
      setLoading(true);
      try {
        const res = await fetch(`/api/quotes?symbols=${encodeURIComponent(sig)}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (cancelled) return;
        setQuotes(data.quotes ?? []);
        setUpdatedAt(data.fetchedAt ?? Date.now());
      } catch (e) {
        console.error("Ticker fetch failed", e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchQuotes();
    const id = setInterval(fetchQuotes, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [symbols]);

  if (symbols.length === 0) return null;

  const items = quotes.length > 0 ? quotes : symbols.map((s) => ({ symbol: s } as Quote));
  const doubled = [...items, ...items];

  return (
    <div className="border-b border-border bg-panel">
      <div className="flex items-center gap-3 px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span
              className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                loading ? "animate-ping bg-accent2" : "bg-accent"
              }`}
            />
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                loading ? "bg-accent2" : "bg-accent"
              }`}
            />
          </span>
          <span className="text-xs text-muted">
            {updatedAt
              ? `Live • ${new Date(updatedAt).toLocaleTimeString("en-AU")}`
              : "Loading…"}
          </span>
        </div>
        <div className="overflow-hidden no-scrollbar flex-1">
          <div className="ticker-track flex w-max gap-6 whitespace-nowrap">
            {doubled.map((q, i) => (
              <TickerItem key={`${q.symbol}-${i}`} q={q} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TickerItem({ q }: { q: Quote }) {
  const label = DEFAULT_LABEL[q.symbol] ?? q.shortName ?? q.symbol;
  const up = (q.change ?? 0) > 0;
  const down = (q.change ?? 0) < 0;
  const color = up ? "text-accent" : down ? "text-danger" : "text-muted";
  const arrow = up ? "▲" : down ? "▼" : "•";
  return (
    <div className="flex items-baseline gap-2 text-sm">
      <span className="font-mono text-xs text-muted">{q.symbol}</span>
      <span className="text-text">{label}</span>
      {q.price !== null && q.price !== undefined ? (
        <span className="font-mono text-text">
          {q.currency ? formatCurrency(q.price, q.currency) : q.price.toFixed(2)}
        </span>
      ) : (
        <span className="text-muted">—</span>
      )}
      {q.changePct !== null && q.changePct !== undefined ? (
        <span className={`font-mono ${color}`}>
          {arrow} {formatPct(q.changePct)}
        </span>
      ) : null}
    </div>
  );
}
