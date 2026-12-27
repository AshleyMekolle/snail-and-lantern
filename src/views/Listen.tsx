"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { DownIcon, UpIcon } from "@/components/art/icons";
import { Scene } from "@/components/art/emblems";
import { Head, Page, RuleVine, Trouble } from "@/components/Bits";
import { AmbientControls, ambientNames } from "@/components/listen/Ambient";
import { addTrack, AttachPicker, newList, TrackPlayer } from "@/components/listen/Player";
import { useToast } from "@/components/Toast";
import { get, newId, put, remove, useAll, type Playlist, type Track } from "@/lib/db";
import { readLink, trackName } from "@/lib/music";

const swap = (a: Playlist, b: Playlist) => { void put("playlists", { ...a, order: b.order }); void put("playlists", { ...b, order: a.order }); };
export function Listen() {
  const lists = useAll("playlists").toSorted((a, b) => a.order - b.order); const [name, setName] = useState(""), [open, setOpen] = useState<string | null>(null);
  const make = async (n: string) => { if (!n.trim()) return; setOpen(await newList(n.trim())); setName(""); };
  return (
    <Page>
      <Head title="Listening" art={<Scene id="listen" />}>Music from Apple Music, talks from YouTube, podcasts, your own files, and two sounds that I make here. Nothing plays until you press play.</Head>
      <section><h2>Weather</h2><p className="mb-3 text-faded">Made on your device as you listen, so it works with no internet.</p><AmbientControls /></section>
      <RuleVine />
      <section>
        <h2>Playlists</h2>
        {lists.length === 0 && <div className="mt-2"><p>You haven’t any yet. Name one for when you’d want it.</p><div className="mt-3 flex flex-wrap gap-2">{["Quiet mornings", "Hard days", "Sunday"].map((n) => <button key={n} type="button" className="chip" onClick={() => void make(n)}>{n}</button>)}</div></div>}
        <ul className="mt-3">{lists.map((l, i) => (
          <li key={l.id} className="border-b border-rule">
            <div className="flex items-center"><button type="button" aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? null : l.id)} className="min-w-0 flex-1 py-3 text-left"><span className="block font-title text-[1.4rem] leading-tight">{l.name}</span><span className="label text-faded">{l.tracks.length === 0 ? "Nothing in it yet" : l.tracks.length === 1 ? "One thing" : `${l.tracks.length} things`}</span></button>
              <button type="button" className="grid h-11 w-11 place-items-center" aria-label={`Move ${l.name} up`} disabled={i === 0} onClick={() => swap(l, lists[i - 1])}><UpIcon /></button><button type="button" className="grid h-11 w-11 place-items-center" aria-label={`Move ${l.name} down`} disabled={i === lists.length - 1} onClick={() => swap(l, lists[i + 1])}><DownIcon /></button></div>
            {open === l.id && <Inside list={l} />}
          </li>))}</ul>
        <form className="mt-5 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); void make(name); }}><label className="label min-w-52 flex-1">Name for a new playlist<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="mt-1" /></label><button className="btn">Make it</button></form>
      </section>
      {lists.length > 0 && <section className="mt-10"><h2>On the Today page</h2><AttachPicker slot="today" label="Keep this one to hand every day" /><p className="mt-2 text-faded">You can also keep a playlist with a plan, from the plan’s own page, or with something you’ve written in your journal.</p></section>}
      <p className="mt-10">Looking for someone to listen to? <Link href="/voices">Here are some people worth following</Link>.</p>
    </Page>
  );
}
function Inside({ list }: { list: Playlist }) {
  const [playing, setPlaying] = useState<string | null>(null), [editing, setEditing] = useState<string | null>(null), toast = useToast();
  const save = (p: Partial<Playlist>) => { const cur = get("playlists", list.id); if (cur) void put("playlists", { ...cur, ...p }); };
  const edit = (id: string, p: Partial<Track>) => save({ tracks: get("playlists", list.id)!.tracks.map((t) => (t.id === id ? { ...t, ...p } : t)) });
  const move = (i: number, d: number) => { const t = [...list.tracks]; [t[i], t[i + d]] = [t[i + d], t[i]]; save({ tracks: t }); };
  const drop = (t: Track) => { const before = get("playlists", list.id)!; save({ tracks: before.tracks.filter((x) => x.id !== t.id) }); toast("Taken off the list.", { label: "Undo", run: () => void put("playlists", before) }); };
  const del = () => { const keep = get("playlists", list.id)!; void remove("playlists", list.id); toast("Playlist deleted.", { label: "Undo", run: () => void put("playlists", keep) }); };
  return (
    <div className="pb-7">
      <ol className="space-y-7">{list.tracks.map((t, i) => (
        <li key={t.id} className="border-l-[3px] border-moss pl-4">
          {editing === t.id ? (
            <div className="label space-y-3 pb-3"><label className="block">Title<input defaultValue={t.title} onChange={(e) => edit(t.id, { title: e.target.value })} className="mt-1" /></label><label className="block">Why it matters to you<textarea rows={2} defaultValue={t.note} onChange={(e) => edit(t.id, { note: e.target.value })} className="mt-1" /></label><button type="button" className="btn" onClick={() => setEditing(null)}>Done</button></div>
          ) : <><p className="font-title text-xl leading-tight">{trackName(t)}</p>{t.note && <p className="mt-1">{t.note}</p>}</>}
          <div className="mt-3"><TrackPlayer track={t} open={playing === t.id} onOpen={() => setPlaying(t.id)} /></div>
          <div className="flex flex-wrap items-center gap-x-4">{editing !== t.id && <button type="button" className="link" onClick={() => setEditing(t.id)}>Title and note</button>}<button type="button" className="link !text-berry" aria-label={`Take ${trackName(t)} off the list`} onClick={() => drop(t)}>Take it off</button><button type="button" className="grid h-11 w-11 place-items-center" aria-label={`Move ${trackName(t)} up`} disabled={i === 0} onClick={() => move(i, -1)}><UpIcon /></button><button type="button" className="grid h-11 w-11 place-items-center" aria-label={`Move ${trackName(t)} down`} disabled={i === list.tracks.length - 1} onClick={() => move(i, 1)}><DownIcon /></button></div>
        </li>))}</ol>
      <Adder list={list} />
      <div className="label mt-6 flex flex-wrap items-end gap-4 border-t border-rule pt-4"><label className="min-w-48 flex-1">Rename<input defaultValue={list.name} maxLength={60} onChange={(e) => { if (e.target.value.trim()) save({ name: e.target.value.trim() }); }} className="mt-1" /></label><button type="button" className="link !text-berry" onClick={del}>Delete this playlist</button></div>
    </div>
  );
}
function Adder({ list }: { list: Playlist }) {
  const [url, setUrl] = useState(""), [title, setTitle] = useState(""), [note, setNote] = useState(""), [why, setWhy] = useState(""), file = useRef<HTMLInputElement>(null);
  const r = url.trim().length > 7 ? readLink(url) : null;
  const add = async (e: React.FormEvent) => { e.preventDefault(); const x = readLink(url); if (!x.ok) { setWhy(x.why); return; } await addTrack(list.id, { url: x.player.open, title: title.trim(), note: note.trim() }); setUrl(""); setTitle(""); setNote(""); setWhy(""); };
  const own = async (f?: File) => {
    if (!f) return; if (!f.type.startsWith("audio/") && !/\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(f.name)) { setWhy("That isn’t a sound file. MP3 and M4A nearly always work."); return; }
    const id = newId(); await put("audio", { id, name: f.name, type: f.type, blob: f }); await addTrack(list.id, { kind: "file", url: id, title: f.name.replace(/\.[^.]+$/, ""), note: "" }); setWhy("");
  };
  return (
    <div className="mt-7 bg-wash p-4">
      <form onSubmit={add} className="label space-y-3" noValidate>
        <p className="font-title text-xl">Add something</p>
        <label className="block">Paste a link<input type="url" inputMode="url" value={url} onChange={(e) => { setUrl(e.target.value); setWhy(""); }} placeholder="https://music.apple.com/" className="mt-1" aria-describedby={`help-${list.id}`} /></label>
        <p id={`help-${list.id}`} className="text-faded">An Apple Music song, album, playlist or station from any country. Or a YouTube video, or a podcast from Apple Podcasts. One link to a whole Apple Music playlist is fine.</p>
        {why && <Trouble>{why}</Trouble>}
        {r?.ok && <><p role="status">{r.player.what}. I can’t tell what it’s called from the link, so give it a name if you’d like one.</p><label className="block">Title<input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1" /></label><label className="block">Why it matters to you<textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="mt-1" /></label></>}
        <button className="btn btn-main">Add it</button>
      </form>
      <div className="label mt-4 flex flex-wrap gap-2 border-t border-rule pt-4">
        <button type="button" className="chip" onClick={() => file.current?.click()}>A sound file of mine</button><input ref={file} type="file" accept="audio/*" className="hidden" aria-label="Choose a sound file" onChange={(e) => { void own(e.target.files?.[0]); e.target.value = ""; }} />
        {(Object.keys(ambientNames) as (keyof typeof ambientNames)[]).map((a) => <button key={a} type="button" className="chip" onClick={() => void addTrack(list.id, { kind: "ambient", url: a, title: ambientNames[a], note: "" })}>{ambientNames[a]}</button>)}
      </div>
    </div>
  );
}
