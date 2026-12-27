"use client";
import { useState } from "react";
import { Scene } from "@/components/art/emblems";
import { Autosave } from "@/components/Autosave";
import { Head, Page, RuleVine } from "@/components/Bits";
import { useToast } from "@/components/Toast";
import { suggestions } from "@/data/shelf";
import { get, newId, now, put, remove, useAll, type ShelfBook } from "@/lib/db";

const words: Record<ShelfBook["status"], string> = { reading: "Reading", waiting: "Want to read", finished: "Finished", aside: "Put down" };
const base = { page: 0, pages: 0, notes: "" };
export function Shelf() {
  const mine = useAll("shelf"), [title, setTitle] = useState(""), [author, setAuthor] = useState("");
  const add = (e: React.FormEvent) => { e.preventDefault(); if (!title.trim()) return; void put("shelf", { ...base, id: newId(), title: title.trim(), author: author.trim(), reason: "", status: "reading", created: now() }); setTitle(""); setAuthor(""); };
  return (
    <Page>
      <Head title="Bookshelf" art={<Scene id="library" />}>For books made of paper. A library card is free, and so is asking somebody to read one with you.</Head>
      {(Object.keys(words) as ShelfBook["status"][]).map((s) => { const list = mine.filter((b) => b.status === s).toSorted((a, b) => b.created - a.created); return list.length > 0 && <section key={s} className="mb-9"><h2>{words[s]}</h2><ul>{list.map((b) => <Mine key={b.id} b={b} />)}</ul></section>; })}
      <form onSubmit={add} className="label flex flex-wrap items-end gap-3"><label className="min-w-48 flex-1">Add a book of your own<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="mt-1" /></label><label className="min-w-40 flex-1">Author<input value={author} onChange={(e) => setAuthor(e.target.value)} className="mt-1" /></label><button className="btn">Add</button></form>
      <RuleVine />
      <h2>Some I’d suggest</h2><p className="text-faded">With where each author stands, so that you know whose table you’re sitting at.</p>
      {suggestions.map((g) => <section key={g.title} className="mt-8"><h3 className="text-berry">{g.title}</h3><ul>{g.books.map((x) => { const have = mine.some((m) => m.id === `s:${x.id}`); return (
        <li key={x.id} className="border-b border-rule py-4"><p className="font-title text-[1.3rem] leading-tight">{x.title}</p><p className="label text-faded">{x.author}. {x.where}.</p><p className="mt-1">{x.reason}</p>
          <div className="flex flex-wrap gap-x-5"><button type="button" className="link" disabled={have} onClick={() => void put("shelf", { ...base, id: `s:${x.id}`, title: x.title, author: x.author, reason: x.reason, status: "waiting", created: now() })}>{have ? "On your shelf" : "Put it on my shelf"}<span className="sr-only">: {x.title}</span></button>{x.free && <a className="link inline-flex items-center" href={x.free} target="_blank" rel="noopener noreferrer">Read it free at Project Gutenberg<span className="sr-only">: {x.title}</span></a>}</div></li>); })}</ul></section>)}
    </Page>
  );
}
function Mine({ b }: { b: ShelfBook }) {
  const toast = useToast(), [open, setOpen] = useState(b.status === "reading");
  const save = (p: Partial<ShelfBook>) => { const cur = get("shelf", b.id); if (cur) void put("shelf", { ...cur, ...p }); };
  const num = (v: string) => Math.max(0, Math.min(9999, Math.floor(+v) || 0));
  return (
    <li className="border-b border-rule py-4">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="block w-full text-left"><span className="block font-title text-[1.35rem] leading-tight">{b.title}</span><span className="label text-faded">{b.author}{b.status === "reading" && b.page > 0 && `. On page ${b.page}${b.pages ? ` of ${b.pages}` : ""}`}</span></button>
      {open && <div className="label mt-3 space-y-3">
        {b.reason && <p className="font-read text-base">{b.reason}</p>}
        <div className="flex flex-wrap gap-2" role="group" aria-label={`Where are you with ${b.title}?`}>{(Object.keys(words) as ShelfBook["status"][]).map((s) => <button key={s} type="button" className="chip" aria-pressed={b.status === s} onClick={() => save({ status: s })}>{words[s]}</button>)}</div>
        <div className="flex gap-4"><label className="w-28">Page<input inputMode="numeric" defaultValue={b.page || ""} onChange={(e) => save({ page: num(e.target.value) })} className="mt-1" /></label><label className="w-28">Out of<input inputMode="numeric" defaultValue={b.pages || ""} onChange={(e) => save({ pages: num(e.target.value) })} className="mt-1" /></label></div>
        <Autosave label="Notes" value={b.notes} onSave={(notes) => save({ notes })} rows={4} />
        <button type="button" className="link !text-berry" onClick={() => { void remove("shelf", b.id); toast("Off the shelf.", { label: "Undo", run: () => void put("shelf", b) }); }}>Take it off the shelf</button>
      </div>}
    </li>
  );
}
