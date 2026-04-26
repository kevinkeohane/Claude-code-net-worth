"use client";

import { useMemo, useState } from "react";
import {
  ALL_FLAGS,
  Category,
  Flag,
  FLAG_HELP,
  FLAG_LABEL,
  Item,
} from "@/lib/types";
import { formatAUD } from "@/lib/format";
import { uid } from "@/lib/storage";

interface Props {
  categories: Category[];
  items: Item[];
  onChange: (items: Item[]) => void;
  onCategoriesChange: (cats: Category[]) => void;
}

export function ItemTable({ categories, items, onChange, onCategoriesChange }: Props) {
  const sortedCats = useMemo(
    () => [...categories].sort((a, b) => a.order - b.order),
    [categories]
  );

  const itemsByCat = useMemo(() => {
    const m: Record<string, Item[]> = {};
    for (const c of sortedCats) m[c.id] = [];
    for (const it of items) {
      if (!m[it.categoryId]) m[it.categoryId] = [];
      m[it.categoryId].push(it);
    }
    return m;
  }, [sortedCats, items]);

  function updateItem(updated: Item) {
    onChange(items.map((it) => (it.id === updated.id ? updated : it)));
  }

  function deleteItem(id: string) {
    onChange(items.filter((it) => it.id !== id));
  }

  function addItem(categoryId: string) {
    const newItem: Item = {
      id: uid(),
      categoryId,
      name: "",
      value: 0,
      flags: defaultFlagsForCategory(categories.find((c) => c.id === categoryId)?.name ?? ""),
      createdAt: new Date().toISOString(),
    };
    onChange([...items, newItem]);
  }

  function addCategory() {
    const name = prompt("New category name?");
    if (!name) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    const newCat: Category = {
      id: `c-${uid()}`,
      name: trimmed,
      order: categories.length,
      color: pickColor(categories.length),
    };
    onCategoriesChange([...categories, newCat]);
  }

  function renameCategory(id: string) {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return;
    const name = prompt("Rename category", cat.name);
    if (!name) return;
    onCategoriesChange(
      categories.map((c) => (c.id === id ? { ...c, name: name.trim() } : c))
    );
  }

  function deleteCategory(id: string) {
    const inCat = items.filter((it) => it.categoryId === id);
    if (inCat.length > 0) {
      const ok = confirm(
        `Delete category and ${inCat.length} item${inCat.length === 1 ? "" : "s"} inside it?`
      );
      if (!ok) return;
      onChange(items.filter((it) => it.categoryId !== id));
    }
    onCategoriesChange(categories.filter((c) => c.id !== id));
  }

  return (
    <div className="space-y-6">
      {sortedCats.map((cat) => {
        const list = itemsByCat[cat.id] ?? [];
        const subtotal = list.reduce(
          (s, it) => s + (it.flags.includes("debt") ? -it.value : it.value),
          0
        );
        return (
          <div key={cat.id} className="rounded-lg border border-border bg-panel">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div className="flex items-center gap-3">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ background: cat.color ?? "#60a5fa" }}
                />
                <h3 className="text-base font-semibold">{cat.name}</h3>
                <button
                  onClick={() => renameCategory(cat.id)}
                  className="text-xs text-muted hover:text-text"
                  title="Rename"
                >
                  rename
                </button>
                <button
                  onClick={() => deleteCategory(cat.id)}
                  className="text-xs text-muted hover:text-danger"
                  title="Delete category"
                >
                  delete
                </button>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span className="font-mono text-muted">{formatAUD(subtotal)}</span>
                <button
                  onClick={() => addItem(cat.id)}
                  className="rounded bg-panel2 px-2 py-1 text-xs hover:bg-border"
                >
                  + Add item
                </button>
              </div>
            </div>
            {list.length === 0 ? (
              <div className="px-4 py-3 text-sm text-muted">No items yet.</div>
            ) : (
              <div className="divide-y divide-border">
                {list.map((it) => (
                  <ItemRow
                    key={it.id}
                    item={it}
                    onChange={updateItem}
                    onDelete={deleteItem}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
      <button
        onClick={addCategory}
        className="rounded border border-dashed border-border px-4 py-3 text-sm text-muted hover:bg-panel"
      >
        + Add category
      </button>
    </div>
  );
}

function ItemRow({
  item,
  onChange,
  onDelete,
}: {
  item: Item;
  onChange: (it: Item) => void;
  onDelete: (id: string) => void;
}) {
  const [valueText, setValueText] = useState(item.value.toString());
  const isDebt = item.flags.includes("debt");

  function commitValue(text: string) {
    const cleaned = text.replace(/[^0-9.\-]/g, "");
    const n = cleaned === "" || cleaned === "-" ? 0 : Number(cleaned);
    if (Number.isFinite(n)) onChange({ ...item, value: n });
  }

  function toggleFlag(f: Flag) {
    const has = item.flags.includes(f);
    const next = has ? item.flags.filter((x) => x !== f) : [...item.flags, f];
    onChange({ ...item, flags: next });
  }

  return (
    <div className="grid grid-cols-12 items-center gap-2 px-4 py-2">
      <input
        value={item.name}
        onChange={(e) => onChange({ ...item, name: e.target.value })}
        placeholder="Item name"
        className="col-span-4 rounded bg-panel2 px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-accent2"
      />
      <div className="col-span-3 flex items-center gap-1">
        <span className="text-sm text-muted">$</span>
        <input
          type="text"
          inputMode="decimal"
          value={valueText}
          onChange={(e) => {
            setValueText(e.target.value);
            commitValue(e.target.value);
          }}
          onBlur={() => setValueText(item.value.toString())}
          className={`w-full rounded bg-panel2 px-2 py-1.5 text-right font-mono text-sm outline-none focus:ring-1 focus:ring-accent2 ${
            isDebt ? "text-danger" : ""
          }`}
        />
      </div>
      <div className="col-span-4 flex flex-wrap gap-1">
        {ALL_FLAGS.map((f) => {
          const on = item.flags.includes(f);
          return (
            <button
              key={f}
              onClick={() => toggleFlag(f)}
              title={FLAG_HELP[f]}
              className={`rounded px-1.5 py-0.5 text-xs transition ${
                on
                  ? "bg-accent2 text-bg"
                  : "bg-panel2 text-muted hover:bg-border hover:text-text"
              }`}
            >
              {FLAG_LABEL[f]}
            </button>
          );
        })}
      </div>
      <div className="col-span-1 flex justify-end">
        <button
          onClick={() => onDelete(item.id)}
          className="text-xs text-muted hover:text-danger"
          title="Delete"
        >
          ×
        </button>
      </div>
    </div>
  );
}

function defaultFlagsForCategory(name: string): Flag[] {
  const n = name.toLowerCase();
  if (n.includes("cash")) return ["liquid"];
  if (n.includes("super")) return ["super"];
  if (n.includes("propert") || n.includes("house")) return ["property"];
  if (n.includes("liabilit") || n.includes("debt") || n.includes("mortg")) return ["debt"];
  if (n.includes("equity")) return [];
  return [];
}

const PALETTE = [
  "#34d399",
  "#60a5fa",
  "#a78bfa",
  "#fbbf24",
  "#f97316",
  "#f87171",
  "#22d3ee",
  "#f472b6",
];
function pickColor(i: number) {
  return PALETTE[i % PALETTE.length];
}
