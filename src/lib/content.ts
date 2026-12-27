"use client";
import { useSyncExternalStore } from "react";
import { bookById, type Ref } from "./refs.ts";

type Entry = { data?: unknown; error?: boolean; promise?: Promise<unknown> };
const cache = new Map<string, Entry>();
const listeners = new Set<() => void>();
const IDLE: Entry = {};
export function loadJson<T>(url: string): Promise<T> {
  const hit = cache.get(url);
  if (hit?.promise) return hit.promise as Promise<T>;
  const promise = fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
  cache.set(url, { promise });
  promise.then((data) => cache.set(url, { data, promise }), () => cache.set(url, { error: true })).finally(() => listeners.forEach((l) => l()));
  return promise;
}
const noop = () => {};
/** Reads a stored JSON file. Returns the data, or `error` if it cannot be reached (offline before first save). */
export function useJson<T>(url: string | null): { data?: T; error?: boolean; retry: () => void } {
  const e = useSyncExternalStore((l) => { listeners.add(l); if (url && !cache.has(url)) loadJson(url).catch(noop); return () => { listeners.delete(l); }; }, () => (url && cache.get(url)) || IDLE, () => IDLE);
  return { data: e.data as T | undefined, error: e.error, retry: () => { if (url) { cache.delete(url); loadJson(url).catch(noop); listeners.forEach((l) => l()); } } };
}

export type Seg = number | string | ["j" | "f", string];
export type Block = { t: string; s: Seg[] };
export type BibleBook = { id: string; name: string; first: number; chapters: Block[][]; intro?: Block[] };
export const bibleUrl = (id: string) => `/bible/${id}.json`;
export const useBook = (id: string | null) => useJson<BibleBook>(id && bookById.has(id) ? bibleUrl(id) : null);

export type PlanDay = { title: string; passage: string; short: string; text: string[]; life: string; ask: string; pray: string; do: string; context: string; says: string; debated: string };
export type StudyNote = { p: string; d: number; title: string; ref: string; context: string; says: string; debated: string; live: string };
export type Quote = { text: string; who: string; work: string; translator: string; gutenberg: number };
export type EssayBlock = { t: "p" | "h" | "quote" | "verse"; s: string };
export type Essay = { id: string; title: string; blurb: string; question: string; people: string; blocks: EssayBlock[] };

/** Lines of a passage. Each piece knows its verse and where it starts inside that verse, so highlights stay in place wherever the passage is shown. */
export type Piece = { v: number; o: number; text: string; j?: boolean };
export type Line = { t: string; pieces: (Piece | { start: number; c: number } | { note: string })[]; c: number };
export function passageLines(book: BibleBook, r: Ref): Line[] {
  const out: Line[] = [];
  for (let c = r.c1; c <= r.c2; c++) {
    let v = 0; const at = new Map<number, number>();
    for (const b of book.chapters[c - book.first] ?? []) {
      const pieces: Line["pieces"] = [];
      for (const s of b.s) {
        if (typeof s === "number") v = s;
        const inside = (c > r.c1 || v >= r.v1 || (v === 0 && r.v1 === 1)) && (c < r.c2 || v <= r.v2);
        if (typeof s === "number") { if (inside) pieces.push({ start: s, c }); continue; }
        if (typeof s !== "string" && s[0] === "f") { if (inside) pieces.push({ note: s[1] }); continue; }
        const text = typeof s === "string" ? s : s[1];
        if (b.t === "h") { if (inside) pieces.push({ v: -1, o: 0, text }); continue; }
        const o = at.get(v) ?? 0; at.set(v, o + text.length);
        if (inside) pieces.push({ v, o, text, j: typeof s !== "string" });
      }
      if (pieces.length || (b.t === "b" && out.length)) out.push({ t: b.t, pieces, c });
    }
  }
  while (out.length && (out[out.length - 1].t === "b" || out[out.length - 1].t === "h")) out.pop();
  return out;
}
export const verseText = (book: BibleBook, r: Ref) => passageLines(book, r).filter((l) => l.t !== "h").flatMap((l) => l.pieces).map((p) => ("text" in p && p.v > 0 ? p.text : "")).join("").replace(/\s+/g, " ").trim();
