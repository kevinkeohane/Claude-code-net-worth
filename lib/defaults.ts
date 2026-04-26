import { AppState, Category, Item } from "./types";

const cat = (id: string, name: string, order: number, color: string): Category => ({
  id,
  name,
  order,
  color,
});

const it = (
  id: string,
  categoryId: string,
  name: string,
  value: number,
  flags: Item["flags"]
): Item => ({
  id,
  categoryId,
  name,
  value,
  flags,
  createdAt: new Date().toISOString(),
});

export function defaultState(): AppState {
  const categories: Category[] = [
    cat("c-cash", "Cash", 0, "#34d399"),
    cat("c-investments", "Investments", 1, "#60a5fa"),
    cat("c-equity", "Private Equity", 2, "#a78bfa"),
    cat("c-super", "Super", 3, "#fbbf24"),
    cat("c-property", "Property", 4, "#f97316"),
    cat("c-debt", "Liabilities", 5, "#f87171"),
  ];

  const items: Item[] = [
    it("i-smart", "c-cash", "Smart Access", 0, ["liquid"]),
    it("i-netbank", "c-cash", "Netbank Saver", 0, ["liquid"]),
    it("i-cdia", "c-cash", "CDIA", 0, ["liquid"]),
    it("i-nab", "c-cash", "NAB", 0, ["liquid"]),
    it("i-index", "c-investments", "Index fund", 0, ["liquid"]),
    it("i-google", "c-equity", "Google equity", 0, []),
    it("i-stripe", "c-equity", "Stripe Equity", 0, []),
    it("i-anthropic", "c-equity", "Anthropic Equity", 0, []),
    it("i-super", "c-super", "Super", 0, ["super"]),
    it("i-house", "c-property", "House value", 0, ["property"]),
    it("i-mortgage", "c-debt", "Mortgage", 0, ["debt", "property"]),
  ];

  return {
    categories,
    items,
    snapshots: [],
    tickers: ["^GSPC", "AAPL", "MSFT", "GOOGL", "AMZN", "NVDA", "META", "TSLA", "VTS.AX"],
    schemaVersion: 1,
  };
}
