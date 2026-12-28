"use client";

import { useSyncExternalStore } from "react";
import type { Progress, WordStatus } from "./types";

const KEY = "ielts-cards:progress:v1";
const EMPTY: Progress = {};

let cache: Progress | null = null;
const listeners = new Set<() => void>();

function parse(raw: string | null): Progress {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return EMPTY;
    return Object.fromEntries(
      Object.entries(data).filter((entry): entry is [string, WordStatus] => entry[1] === "learning" || entry[1] === "known"),
    );
  } catch {
    return EMPTY;
  }
}

export function readProgress(): Progress {
  if (cache === null) {
    try {
      cache = parse(localStorage.getItem(KEY));
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}

/** Меняет статусы переданных слов, остальные не трогает. */
export function saveStatuses(changes: Progress): void {
  const current = readProgress();
  const changed = Object.entries(changes).filter(([id, status]) => (current[id] ?? "new") !== status);
  if (changed.length === 0) return;
  const next: Record<string, WordStatus> = { ...current };
  for (const [id, status] of changed) {
    if (status === "new") delete next[id];
    else next[id] = status;
  }
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Хранилище закрыто или заполнено: прогресс живёт до закрытия вкладки.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    cache = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** null, пока страница не ожила в браузере: в готовом HTML прогресс неизвестен. */
export function useProgress(): Progress | null {
  return useSyncExternalStore<Progress | null>(subscribe, readProgress, () => null);
}

export function countKnown(progress: Progress): { total: number; byTopic: Record<string, number> } {
  const byTopic: Record<string, number> = {};
  let total = 0;
  for (const [id, status] of Object.entries(progress)) {
    if (status !== "known") continue;
    const slug = id.slice(0, id.lastIndexOf("-"));
    byTopic[slug] = (byTopic[slug] ?? 0) + 1;
    total += 1;
  }
  return { total, byTopic };
}
