"use client";
import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { useSyncExternalStore } from "react";

export type ColourId = "gold" | "leaf" | "sky" | "rose" | "plum";
export type Part = { src: string; k: string; s: number; e: number; q: string };
export type Annotation = { id: string; colour: ColourId; note: string; tags: string[]; parts: Part[]; label: string; href: string; created: number; updated: number };
export type Bookmark = { id: string; book: string; c: number; created: number };
export type Progress = { id: string; status: "active" | "paused" | "finished"; at: number; done: number[]; skipped: number[]; started: number; touched: number };
export type CustomDay = { passage: string; title: string; question: string };
export type CustomPlan = { id: string; title: string; note: string; days: CustomDay[]; created: number };
export type JournalEntry = { id: string; title: string; text: string; quote?: string; link?: { label: string; href: string }; playlist?: string; created: number; updated: number };
export type Prayer = { id: string; text: string; status: "asking" | "answered" | "resting"; answer: string; answeredAt?: number; created: number };
export type ShelfBook = { id: string; title: string; author: string; reason: string; status: "waiting" | "reading" | "finished" | "aside"; page: number; pages: number; notes: string; created: number };
export type TrackKind = "apple" | "youtube" | "podcast" | "file" | "ambient";
export type Track = { id: string; kind: TrackKind; url: string; title: string; note: string };
export type Playlist = { id: string; name: string; order: number; tracks: Track[]; created: number };
export type AudioFile = { id: string; name: string; type: string; blob: Blob };
export type Worksheet = { id: string; ref: string; observe: string; interpret: string; apply: string; updated: number };
export type Settings = {
  id: "app"; theme: "auto" | "light" | "dark"; size: number; colours: Record<ColourId, string>; calendar: "west" | "east" | "none"; minutes: 5 | 15 | 30;
  current?: string; last?: { b: string; c: number }; attach: Record<string, string>; community: { church: string; person: string };
};
export const defaultSettings: Settings = {
  id: "app", theme: "auto", size: 1, calendar: "west", minutes: 15, attach: {}, community: { church: "", person: "" },
  colours: { gold: "Promise", sky: "Question", leaf: "Do this", rose: "This hurts", plum: "Beautiful" },
};

export type Stores = {
  settings: Settings; annotations: Annotation; bookmarks: Bookmark; progress: Progress; customPlans: CustomPlan; journal: JournalEntry;
  prayers: Prayer; shelf: ShelfBook; playlists: Playlist; audio: AudioFile; worksheets: Worksheet;
};
export type StoreName = keyof Stores;
export const storeNames: StoreName[] = ["settings", "annotations", "bookmarks", "progress", "customPlans", "journal", "prayers", "shelf", "playlists", "audio", "worksheets"];
type Schema = DBSchema & { [K in StoreName]: { key: string; value: Stores[K] } };

let db: Promise<IDBPDatabase<Schema>> | null = null;
const open = () => (db ??= openDB<Schema>("snail-and-lantern", 1, {
  upgrade(d) { for (const n of storeNames) if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: "id" }); },
}));

const memory = Object.fromEntries(storeNames.map((n) => [n, new Map()])) as { [K in StoreName]: Map<string, Stores[K]> };
const snapshots: Partial<Record<StoreName, unknown[]>> = {};
const listeners = new Set<() => void>();
export type Status = "loading" | "ready" | "failed";
let status: Status = "loading";
let channel: BroadcastChannel | null = null;
let started = false;
let asked = false;

// A page that is closing may be stopped before the database has finished. So whatever is still on its way is also
// kept in localStorage, which saves at once, and is moved into the database the next time the app opens.
const SPARE = "unsaved";
const onItsWay = new Map<string, [StoreName, { id: string }]>();
let leaving = false;
type Spare = Record<string, [StoreName, { id: string; updated?: number }]>;
const readSpare = (): Spare => { try { const v = JSON.parse(localStorage.getItem(SPARE) ?? "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; } };
const writeSpare = (v: Spare) => { try { if (Object.keys(v).length) localStorage.setItem(SPARE, JSON.stringify(v)); else localStorage.removeItem(SPARE); } catch { /* storage refused: the database write may still finish */ } };
/** Adds what this page has not finished saving. It never touches what another page left behind. */
function keepSpare() {
  const mine = [...onItsWay].filter(([, [n]]) => n !== "audio");
  if (mine.length) writeSpare({ ...readSpare(), ...Object.fromEntries(mine) });
}
function dropSpare(key: string, value: unknown) {
  const v = readSpare();
  if (v[key] && JSON.stringify(v[key][1]) === JSON.stringify(value)) { delete v[key]; writeSpare(v); }
}
async function moveSpareIn(d: IDBPDatabase<Schema>) {
  for (const [key, [n, v]] of Object.entries(readSpare())) {
    if (storeNames.includes(n) && v?.id) {
      const have = (await d.get(n, v.id)) as { updated?: number } | undefined;
      if (!have || (v.updated ?? 0) >= (have.updated ?? 0)) await d.put(n, v as never);
    }
    dropSpare(key, v);
  }
}

function changed(name?: StoreName) {
  if (name) delete snapshots[name]; else for (const n of storeNames) delete snapshots[n];
  for (const l of listeners) l();
}
async function loadAll() {
  const d = await open();
  if (status === "loading") await moveSpareIn(d);
  await Promise.all(storeNames.map(async (n) => { memory[n].clear(); for (const v of await d.getAll(n)) (memory[n] as Map<string, unknown>).set(v.id, v); }));
}
export function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  // Capture, so that this runs before any text box hands over its last words.
  window.addEventListener("pagehide", () => { leaving = true; keepSpare(); }, true);
  window.addEventListener("pageshow", () => { leaving = false; });
  loadAll().then(() => { status = "ready"; changed(); }, () => { status = "failed"; changed(); });
  if ("BroadcastChannel" in window) {
    channel = new BroadcastChannel("snail-and-lantern");
    channel.onmessage = async (e: MessageEvent<{ name?: StoreName; id?: string }>) => {
      const { name, id } = e.data;
      if (!name || !id) { await loadAll(); changed(); return; }
      const v = await (await open()).get(name, id);
      if (v) (memory[name] as Map<string, unknown>).set(id, v); else memory[name].delete(id);
      changed(name);
    };
  }
}
const subscribe = (l: () => void) => { start(); listeners.add(l); return () => { listeners.delete(l); }; };
const EMPTY: never[] = [];

export const all = <K extends StoreName>(name: K) => (snapshots[name] ??= [...memory[name].values()]) as Stores[K][];
export const get = <K extends StoreName>(name: K, id: string) => memory[name].get(id) as Stores[K] | undefined;
export const useAll = <K extends StoreName>(name: K) => useSyncExternalStore(subscribe, () => all(name), () => EMPTY as Stores[K][]);
export const useOne = <K extends StoreName>(name: K, id: string) => useSyncExternalStore(subscribe, () => get(name, id), () => undefined);
export const useStatus = () => useSyncExternalStore(subscribe, () => status, () => "loading" as Status);
export const useSettings = () => useOne("settings", "app") ?? defaultSettings;
export const getSettings = () => get("settings", "app") ?? defaultSettings;

export async function put<K extends StoreName>(name: K, value: Stores[K]) {
  (memory[name] as Map<string, Stores[K]>).set(value.id, value);
  const key = `${name}/${value.id}`, entry: [StoreName, { id: string }] = [name, value];
  onItsWay.set(key, entry);
  if (leaving) keepSpare();
  changed(name);
  if (!asked) { asked = true; navigator.storage?.persist?.().catch(() => {}); }
  try {
    await (await open()).put(name, value as Schema[K]["value"]);
    if (onItsWay.get(key) === entry) { onItsWay.delete(key); if (leaving) dropSpare(key, value); }
    channel?.postMessage({ name, id: value.id });
  } catch { if (status !== "failed") { status = "failed"; changed(); } }
}
export async function remove(name: StoreName, id: string) {
  memory[name].delete(id);
  onItsWay.delete(`${name}/${id}`);
  const spare = readSpare(); if (spare[`${name}/${id}`]) { delete spare[`${name}/${id}`]; writeSpare(spare); }
  changed(name);
  await (await open()).delete(name, id);
  channel?.postMessage({ name, id });
}
/** Writes many records in one transaction, so a failed import leaves everything as it was. */
export async function writeAll(data: Partial<{ [K in StoreName]: Stores[K][] }>, replace: boolean) {
  const d = await open();
  const tx = d.transaction(storeNames, "readwrite");
  for (const n of storeNames) {
    const store = tx.objectStore(n);
    if (replace) store.clear();
    for (const v of data[n] ?? []) store.put(v as never);
  }
  await tx.done;
  await loadAll();
  changed();
  channel?.postMessage({});
}
export const saveSettings = (p: Partial<Settings>) => put("settings", { ...getSettings(), ...p });
export const newId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const now = () => Date.now();
