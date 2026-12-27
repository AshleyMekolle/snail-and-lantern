"use client";
import { all, storeNames, writeAll, type AudioFile, type StoreName, type Stores } from "./db";
import { parseRef } from "./refs";

type Packed = { app: "snail-and-lantern"; version: 1; made: string; sounds: boolean; data: Record<string, unknown[]> };
const toBase64 = async (b: Blob) => { const bytes = new Uint8Array(await b.arrayBuffer()); let s = ""; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(s); };
const fromBase64 = (s: string, type: string) => { const raw = atob(s), a = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i); return new Blob([a], { type }); };
export async function pack(sounds: boolean): Promise<Blob> {
  const data: Packed["data"] = {};
  for (const n of storeNames) data[n] = n === "audio" ? (sounds ? await Promise.all((all("audio") as AudioFile[]).map(async ({ blob, ...f }) => ({ ...f, base64: await toBase64(blob) }))) : []) : all(n);
  return new Blob([JSON.stringify({ app: "snail-and-lantern", version: 1, made: new Date().toISOString(), sounds, data } satisfies Packed, null, 1)], { type: "application/json" });
}
const str = (v: unknown) => typeof v === "string", num = (v: unknown) => typeof v === "number" && Number.isFinite(v), list = Array.isArray;
type R = Record<string, unknown>;
/** Checks each kind of record, so that a damaged or edited file cannot break a page later. */
const sound: Record<StoreName, (r: R) => boolean> = {
  settings: (r) => r.id === "app", annotations: (r) => str(r.colour) && str(r.note) && str(r.label) && str(r.href) && (r.href as string).startsWith("/") && list(r.tags) && list(r.parts) && r.parts.length > 0 && (r.parts as R[]).every((p) => str(p.src) && str(p.k) && str(p.q) && num(p.s) && num(p.e)),
  bookmarks: (r) => str(r.book) && num(r.c), progress: (r) => num(r.at) && list(r.done) && list(r.skipped) && ["active", "paused", "finished"].includes(r.status as string), customPlans: (r) => str(r.title) && str(r.note) && list(r.days) && r.days.length > 0 && (r.days as R[]).every((d) => str(d.passage) && parseRef(d.passage as string) !== null && str(d.title) && str(d.question)),
  journal: (r) => str(r.text) && str(r.title) && (r.link === undefined || str((r.link as R).href) && ((r.link as R).href as string).startsWith("/")), prayers: (r) => str(r.text) && ["asking", "answered", "resting"].includes(r.status as string), shelf: (r) => str(r.title) && str(r.author) && str(r.notes) && ["waiting", "reading", "finished", "aside"].includes(r.status as string),
  playlists: (r) => str(r.name) && num(r.order) && list(r.tracks) && (r.tracks as R[]).every((t) => str(t.id) && str(t.url) && str(t.kind) && str(t.title) && str(t.note)), audio: (r) => str(r.name) && str(r.type) && str(r.base64), worksheets: (r) => str(r.ref) && str(r.observe) && str(r.interpret) && str(r.apply),
};
export type Opened = { made: string; sounds: boolean; counts: Partial<Record<StoreName, number>>; left: number; data: Partial<{ [K in StoreName]: Stores[K][] }> };
export function unpack(text: string): Opened {
  let p: Packed;
  try { p = JSON.parse(text); } catch { throw new Error("I can’t read that file. It may be damaged, or not a backup from this app."); }
  if (p?.app !== "snail-and-lantern" || typeof p.data !== "object" || !p.data) throw new Error("That isn’t a backup from Snail & Lantern.");
  if (p.version !== 1) throw new Error("That backup was made by a newer version of this app than the one you have.");
  const data: Record<string, unknown[]> = {}, counts: Opened["counts"] = {}; let left = 0;
  for (const n of storeNames) {
    const rows = list(p.data[n]) ? (p.data[n] as R[]) : [];
    const good = rows.filter((r) => { const ok = !!r && typeof r === "object" && str(r.id) && sound[n](r); if (!ok) left++; return ok; });
    data[n] = n === "audio" ? good.flatMap((r) => { try { return [{ id: r.id, name: r.name, type: r.type, blob: fromBase64(r.base64 as string, r.type as string) }]; } catch { left++; return []; } }) : good;
    counts[n] = data[n].length;
  }
  return { made: String(p.made ?? ""), sounds: !!p.sounds, counts, left, data: data as Opened["data"] };
}
/** Adding never throws away something newer that is already on the device. */
export async function restore(o: Opened, replace: boolean) {
  if (replace) return writeAll(o.data, true);
  const when = (r: unknown) => { const x = r as R; return Number(x.updated ?? x.touched ?? x.created ?? 0); };
  const data = Object.fromEntries(storeNames.map((n) => { const have = new Map(all(n).map((r) => [r.id, r])); return [n, (o.data[n] ?? []).filter((r) => !have.has(r.id) || (n !== "settings" && when(r) > when(have.get(r.id))))]; }));
  return writeAll(data as Opened["data"], false);
}
