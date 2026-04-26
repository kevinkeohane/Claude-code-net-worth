import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

async function fetchOne(symbol: string): Promise<Quote> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?interval=1m&range=1d`;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        Accept: "application/json",
      },
      cache: "no-store",
    });
    if (!res.ok) {
      return {
        symbol,
        price: null,
        previousClose: null,
        change: null,
        changePct: null,
        marketTime: null,
        error: `HTTP ${res.status}`,
      };
    }
    const data = await res.json();
    const result = data?.chart?.result?.[0];
    if (!result) {
      return {
        symbol,
        price: null,
        previousClose: null,
        change: null,
        changePct: null,
        marketTime: null,
        error: data?.chart?.error?.description ?? "no result",
      };
    }
    const meta = result.meta ?? {};
    const price = typeof meta.regularMarketPrice === "number" ? meta.regularMarketPrice : null;
    const prev =
      typeof meta.chartPreviousClose === "number"
        ? meta.chartPreviousClose
        : typeof meta.previousClose === "number"
          ? meta.previousClose
          : null;
    const change = price !== null && prev !== null ? price - prev : null;
    const changePct = change !== null && prev ? (change / prev) * 100 : null;
    return {
      symbol,
      shortName: meta.shortName,
      longName: meta.longName,
      currency: meta.currency,
      price,
      previousClose: prev,
      change,
      changePct,
      marketTime: meta.regularMarketTime ?? null,
      exchange: meta.fullExchangeName ?? meta.exchangeName,
    };
  } catch (e) {
    return {
      symbol,
      price: null,
      previousClose: null,
      change: null,
      changePct: null,
      marketTime: null,
      error: e instanceof Error ? e.message : "fetch failed",
    };
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbolsParam = searchParams.get("symbols") ?? "";
  const symbols = symbolsParam
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 25);

  if (symbols.length === 0) {
    return NextResponse.json({ quotes: [] });
  }

  const quotes = await Promise.all(symbols.map(fetchOne));
  return NextResponse.json(
    { quotes, fetchedAt: Date.now() },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
