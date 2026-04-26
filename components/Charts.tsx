"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import { Snapshot } from "@/lib/types";
import { formatAUD, shortDate } from "@/lib/format";

const PALETTE = [
  "#34d399",
  "#60a5fa",
  "#a78bfa",
  "#fbbf24",
  "#f97316",
  "#f87171",
  "#22d3ee",
  "#f472b6",
  "#facc15",
  "#4ade80",
];

export function NetWorthOverTimeChart({ snapshots }: { snapshots: Snapshot[] }) {
  const data = [...snapshots]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((s) => ({
      date: shortDate(s.date),
      "Net Worth": Math.round(s.totals.netWorth),
      "Liquid": Math.round(s.totals.totalLiquid),
      "Liquid + House": Math.round(s.totals.totalLiquidPlusSellingHouse),
      "Inc. Super": Math.round(s.totals.assetsPlusHouseIncSuper),
    }));

  if (data.length === 0) {
    return (
      <EmptyChart label="No snapshots yet — take one to start tracking over time." />
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#222933" strokeDasharray="3 3" />
          <XAxis dataKey="date" stroke="#8a93a0" fontSize={12} />
          <YAxis
            stroke="#8a93a0"
            fontSize={12}
            tickFormatter={(v) => formatAUD(v as number, { compact: true })}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line
            type="monotone"
            dataKey="Net Worth"
            stroke="#34d399"
            strokeWidth={2.5}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="Liquid"
            stroke="#60a5fa"
            strokeWidth={1.5}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="Liquid + House"
            stroke="#a78bfa"
            strokeWidth={1.5}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="Inc. Super"
            stroke="#fbbf24"
            strokeWidth={1.5}
            dot={false}
            strokeDasharray="4 4"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StackedByCategoryChart({ snapshots }: { snapshots: Snapshot[] }) {
  const sorted = [...snapshots].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length === 0) return <EmptyChart label="No snapshots yet." />;

  const catNames = Array.from(
    new Set(sorted.flatMap((s) => s.items.map((it) => it.categoryName)))
  );
  const data = sorted.map((s) => {
    const row: Record<string, number | string> = { date: shortDate(s.date) };
    for (const c of catNames) row[c] = 0;
    for (const it of s.items) {
      if (it.flags.includes("debt")) continue;
      row[it.categoryName] = (Number(row[it.categoryName] ?? 0) || 0) + it.value;
    }
    return row;
  });

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#222933" strokeDasharray="3 3" />
          <XAxis dataKey="date" stroke="#8a93a0" fontSize={12} />
          <YAxis
            stroke="#8a93a0"
            fontSize={12}
            tickFormatter={(v) => formatAUD(v as number, { compact: true })}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {catNames.map((c, i) => (
            <Area
              key={c}
              type="monotone"
              dataKey={c}
              stackId="1"
              stroke={PALETTE[i % PALETTE.length]}
              fill={PALETTE[i % PALETTE.length]}
              fillOpacity={0.5}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ConcentrationDonut({
  data,
  title,
}: {
  data: { name: string; value: number }[];
  title: string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return <EmptyChart label="Nothing to show yet." />;
  return (
    <div className="h-72 w-full">
      <div className="mb-1 text-xs uppercase tracking-wide text-muted">{title}</div>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={1}
            stroke="#0b0d10"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip totalForPct={total} />} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) {
    return <span className="text-xs text-muted">—</span>;
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 80;
  const h = 22;
  const step = w / (values.length - 1);
  const pts = values
    .map((v, i) => `${(i * step).toFixed(1)},${(h - ((v - min) / range) * h).toFixed(1)}`)
    .join(" ");
  const last = values[values.length - 1];
  const first = values[0];
  const stroke = last >= first ? "#34d399" : "#f87171";
  return (
    <svg width={w} height={h} className="inline-block align-middle">
      <polyline
        points={pts}
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CustomTooltip({
  active,
  payload,
  label,
  totalForPct,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
  totalForPct?: number;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded border border-border bg-panel p-2 text-xs shadow-lg">
      {label ? <div className="mb-1 text-muted">{label}</div> : null}
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: p.color }}
          />
          <span className="text-text">{p.name}</span>
          <span className="ml-auto font-mono">
            {formatAUD(p.value)}
            {totalForPct ? ` (${((p.value / totalForPct) * 100).toFixed(1)}%)` : ""}
          </span>
        </div>
      ))}
    </div>
  );
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex h-48 items-center justify-center rounded border border-dashed border-border text-sm text-muted">
      {label}
    </div>
  );
}
