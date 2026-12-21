"use client";

import { useMemo, useSyncExternalStore } from "react";

export type PaperStatus = "To Read" | "Reading" | "Studied" | "Key Reference";

export interface PaperEntry {
  id: string;
  title: string;
  authorsYear: string;
  topic: string;
  status: PaperStatus;
  url: string;
  keyInputs: string;
  howToUse: string;
  addedDate: string;
}

export type GapStatus = "Open Gap" | "Investigating" | "Addressed";
export type GapLinkRQ = "RQ1" | "RQ2" | "RQ3" | "Workflow";

export interface ResearchGapEntry {
  id: string;
  code: string;
  title: string;
  linkedRQ: GapLinkRQ;
  status: GapStatus;
  description: string;
  evidenceOrSource: string;
  ourContribution: string;
}

export const PAPERS_KEY = "simcopilot_papers_v1";
export const GAPS_KEY = "simcopilot_gaps_v1";
export const STORE_EVENT = "simcopilot-workspace-change";

export const EMPTY_ARRAY_JSON = "[]";

export function subscribeStore(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

export function readLocalStore(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeLocalStore(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function useLocalStore<T>(
  key: string,
  fallbackObj: T,
  fallbackJson: string
): [T, (next: T) => void] {
  const raw = useSyncExternalStore(
    subscribeStore,
    () => readLocalStore(key, fallbackJson),
    () => fallbackJson
  );

  const value = useMemo(() => {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallbackObj;
    }
  }, [raw, fallbackObj]);

  const setValue = (next: T) => writeLocalStore(key, next);
  return [value, setValue];
}

export function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
