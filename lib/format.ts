export function formatAUD(n: number, opts?: { compact?: boolean; sign?: boolean }): string {
  const compact = opts?.compact ?? false;
  const sign = opts?.sign ?? false;
  const abs = Math.abs(n);
  let str: string;
  if (compact && abs >= 1_000_000) {
    str = `$${(n / 1_000_000).toLocaleString("en-AU", { maximumFractionDigits: 2 })}M`;
  } else if (compact && abs >= 1_000) {
    str = `$${(n / 1_000).toLocaleString("en-AU", { maximumFractionDigits: 1 })}k`;
  } else {
    str = n.toLocaleString("en-AU", {
      style: "currency",
      currency: "AUD",
      maximumFractionDigits: 2,
    });
  }
  if (sign && n > 0) return `+${str}`;
  return str;
}

export function formatCurrency(n: number, currency: string): string {
  try {
    return n.toLocaleString("en-US", { style: "currency", currency, maximumFractionDigits: 2 });
  } catch {
    return `${currency} ${n.toFixed(2)}`;
  }
}

export function formatPct(n: number, digits = 2): string {
  const v = n.toFixed(digits);
  return `${n > 0 ? "+" : ""}${v}%`;
}

export function shortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "2-digit" });
}

export function monthKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
