"use client";

import { AppState } from "./types";
import { defaultState } from "./defaults";

const KEY = "net-worth-tracker.v1";
const SCHEMA_VERSION = 1;

export function loadState(): AppState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.schemaVersion) parsed.schemaVersion = SCHEMA_VERSION;
    return migrate(parsed);
  } catch (e) {
    console.error("Failed to load state, using defaults", e);
    return defaultState();
  }
}

export function saveState(state: AppState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Failed to save state", e);
  }
}

function migrate(state: AppState): AppState {
  return state;
}

export function exportJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function importJson(text: string): AppState {
  const parsed = JSON.parse(text) as AppState;
  if (!parsed.categories || !parsed.items) {
    throw new Error("Invalid file: missing categories or items");
  }
  return migrate(parsed);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
