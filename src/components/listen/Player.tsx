"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { all, get, getSettings, newId, now, put, saveSettings, useAll, useOne, useSettings, type Playlist, type Track } from "@/lib/db";
import { openLabel, readLink, trackName } from "@/lib/music";
import { PlayIcon } from "../art/icons";
import { Trouble } from "../Bits";
import { ambientNames, playAmbient, stopAmbient, useAmbient, type AmbientId } from "./Ambient";

const watchLine = (l: () => void) => { addEventListener("online", l); addEventListener("offline", l); return () => { removeEventListener("online", l); removeEventListener("offline", l); }; };
export const useOnline = () => useSyncExternalStore(watchLine, () => navigator.onLine, () => true);

/** One thing to listen to. The player is only fetched when it is asked for, and nothing starts by itself. */
export function TrackPlayer({ track, open, onOpen }: { track: Track; open: boolean; onOpen: () => void }) {
  const online = useOnline(), sound = useAmbient();
  const name = trackName(track);
  if (track.kind === "ambient") { const id = track.url as AmbientId, on = sound.playing === id; return <button type="button" className="btn" aria-pressed={on} onClick={() => (on ? stopAmbient() : void playAmbient(id))}>{on ? "Stop" : "Play"} {ambientNames[id]?.toLowerCase()}</button>; }
  if (track.kind === "file") return open ? <FilePlayer id={track.url} name={name} /> : <button type="button" className="btn" onClick={onOpen}><PlayIcon /> Get it ready<span className="sr-only">: {name}</span></button>;
  const r = readLink(track.url);
  if (!r.ok) return <Trouble>{r.why}</Trouble>;
  const p = r.player;
  return (
    <div>
      {open && online && (
        <div className="mb-3 border-y-[3px] border-double border-moss py-3">
          <iframe title={`${name}, player`} src={p.src} allow={p.allow} sandbox={p.sandbox} referrerPolicy="strict-origin-when-cross-origin" loading="lazy" height={p.height || undefined} style={p.kind === "youtube" ? { width: "100%", aspectRatio: "16 / 9", border: 0 } : { width: "100%", maxWidth: 660, overflow: "hidden", borderRadius: 10, border: 0 }} />
          <p className="label mt-2 text-faded">{p.kind === "apple" ? "Press play inside the player. Unless you’re signed in to Apple Music, you may only hear a preview. If it stays empty, the link has probably gone, or isn’t available in your country." : "Press play inside the player. If it stays empty or shows an error, the link has probably gone."}</p>
        </div>
      )}
      {!online && <p className="label mb-2 text-faded" role="status">You’re offline, so this can’t play now. The sounds made in the app still work, and so do your own files.</p>}
      <div className="flex flex-wrap items-center gap-3">
        {!open && online && <button type="button" className="btn" onClick={onOpen}><PlayIcon /> Show the player<span className="sr-only">: {name}</span></button>}
        <a className="btn" href={p.open} target="_blank" rel="noopener noreferrer">{openLabel[p.kind]}</a>
      </div>
    </div>
  );
}
function FilePlayer({ id, name }: { id: string; name: string }) {
  const f = useOne("audio", id), el = useRef<HTMLAudioElement>(null), [bad, setBad] = useState(false);
  useEffect(() => { const a = el.current; if (!f || !a) return; const u = URL.createObjectURL(f.blob); a.src = u; const stop = () => a.pause(); addEventListener("sleep-timer", stop); return () => { removeEventListener("sleep-timer", stop); a.removeAttribute("src"); URL.revokeObjectURL(u); }; }, [f]);
  if (!f) return <Trouble>This sound file isn’t on this device. If you brought a backup across without the sounds in it, add the file again.</Trouble>;
  return <>{bad && <Trouble>This browser can’t play that kind of file. MP3 and M4A nearly always work.</Trouble>}<audio ref={el} controls preload="metadata" aria-label={name} className="w-full max-w-md" onError={() => setBad(true)} /></>;
}
export function ListPlayer({ list }: { list: Playlist }) {
  const [open, setOpen] = useState<string | null>(null);
  if (!list.tracks.length) return <p className="label text-faded">{list.name} has nothing in it yet. <Link href="/listen">Add something</Link></p>;
  return <ol className="space-y-5">{list.tracks.map((t) => <li key={t.id}><p className="font-title text-xl leading-tight">{trackName(t)}</p>{t.note && <p className="mb-2">{t.note}</p>}<div className="mt-2"><TrackPlayer track={t} open={open === t.id} onOpen={() => setOpen(t.id)} /></div></li>)}</ol>;
}
/** A playlist that has been tied to Today or to a plan. Folded away until wanted. */
export function AttachedList({ slot, name }: { slot: string; name: string }) {
  const { attach } = useSettings(), list = useOne("playlists", attach[slot] ?? "");
  if (!list) return null;
  return <details className="mt-5 mb-4 border-y border-rule"><summary className="label min-h-11 py-3">Listen: <span className="font-title text-xl">{list.name}</span> <span className="text-faded">(kept with {name})</span></summary><div className="pb-5"><ListPlayer list={list} /></div></details>;
}
export function AttachPicker({ slot, label = "Playlist" }: { slot: string; label?: string }) {
  const lists = useAll("playlists"), { attach } = useSettings();
  if (!lists.length) return <p className="text-faded">You haven’t made any playlists. <Link href="/listen">Make one</Link>, and you can keep it here.</p>;
  return <label className="label block max-w-sm">{label}<select value={attach[slot] ?? ""} onChange={(e) => { const next = { ...getSettings().attach }; if (e.target.value) next[slot] = e.target.value; else delete next[slot]; void saveSettings({ attach: next }); }} className="mt-1"><option value="">None</option>{lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>;
}
/** Puts one more thing on a playlist, making the list if need be. */
export function AddTo({ url, title, note }: { url: string; title: string; note: string }) {
  const lists = useAll("playlists"), [open, setOpen] = useState(false), [done, setDone] = useState("");
  return done ? <p className="label" role="status">On “{done}”. <Link href="/listen">Go to it</Link></p> : open ? (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Which playlist?">{lists.map((l) => <button key={l.id} type="button" className="chip" onClick={async () => { await addTrack(l.id, { url, title, note }); setDone(l.name); }}>{l.name}</button>)}<button type="button" className="chip" onClick={async () => { const l = await newList("To watch"); await addTrack(l, { url, title, note }); setDone("To watch"); }}>A new one, “To watch”</button></div>
  ) : <button type="button" className="link" onClick={() => setOpen(true)}>Save it to a playlist</button>;
}
export async function newList(name: string) { const id = newId(); await put("playlists", { id, name, order: Math.max(-1, ...all("playlists").map((l) => l.order)) + 1, tracks: [], created: now() }); return id; }
export async function addTrack(list: string, t: { url: string; title: string; note: string; kind?: Track["kind"] }) {
  const l = get("playlists", list); if (!l) return; const r = t.kind ? null : readLink(t.url);
  await put("playlists", { ...l, tracks: [...l.tracks, { id: newId(), kind: t.kind ?? (r?.ok ? r.player.kind : "apple"), url: t.url, title: t.title, note: t.note }] });
}
