"use client";

import { useRef } from "react";
import { AppState } from "@/lib/types";
import { exportJson, importJson } from "@/lib/storage";

export function ImportExport({
  state,
  onImport,
}: {
  state: AppState;
  onImport: (s: AppState) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  function doExport() {
    const blob = new Blob([exportJson(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `net-worth-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function pickFile() {
    fileRef.current?.click();
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = reader.result as string;
        const parsed = importJson(text);
        if (
          confirm(
            `Import will replace your current data. Continue? (${parsed.items.length} items, ${parsed.snapshots.length} snapshots)`
          )
        ) {
          onImport(parsed);
        }
      } catch (err) {
        alert("Failed to import: " + (err instanceof Error ? err.message : String(err)));
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={doExport}
        className="rounded bg-panel2 px-3 py-1.5 text-sm hover:bg-border"
      >
        Export JSON
      </button>
      <button
        onClick={pickFile}
        className="rounded bg-panel2 px-3 py-1.5 text-sm hover:bg-border"
      >
        Import JSON
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={onFile}
      />
    </div>
  );
}
