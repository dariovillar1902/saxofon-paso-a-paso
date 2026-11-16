"use client";
import { useCallback, useSyncExternalStore } from "react";
import type { SongDef } from "./songs";
import type { Instrument } from "./music";

/** Tiny localStorage-backed store shared across components (and tabs). */
function createStore<T>(key: string, fallback: T) {
  const listeners = new Set<() => void>();
  let cache: { raw: string | null; value: T } | null = null;
  const read = (): T => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(key); } catch { /* blocked */ }
    if (cache && cache.raw === raw) return cache.value;
    let value = fallback;
    try { if (raw != null) value = JSON.parse(raw) as T; } catch { /* corrupt */ }
    cache = { raw, value };
    return value;
  };
  const write = (v: T) => {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* blocked */ }
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => { if (e.key === key) l(); };
    window.addEventListener("storage", onStorage);
    return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
  };
  return function useStore(): [T, (v: T) => void] {
    const value = useSyncExternalStore(subscribe, read, () => fallback);
    return [value, useCallback((v: T) => write(v), [])];
  };
}

export const useInstrument = createStore<Instrument>("saxpp.inst", "alto");
export const useMySongs = createStore<SongDef[]>("saxpp.songs", []);
