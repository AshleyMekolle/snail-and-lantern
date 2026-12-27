"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Scene } from "@/components/art/emblems";
import { day, Head, Page, Waiting } from "@/components/Bits";
import { JournalTabs } from "@/components/JournalTabs";
import { COLOURS, groupOf, quoteOf } from "@/components/margin/logic";
import { useMargin } from "@/components/margin/Margin";
import { useToast } from "@/components/Toast";
import { books } from "@/data/books";
import { put, remove, saveSettings, useAll, useSettings, useStatus, type Annotation, type ColourId } from "@/lib/db";

const order = new Map(books.map((b, i) => [b.name, i]));
export function Margins() {
  const list = useAll("annotations"), status = useStatus(), { colours } = useSettings(), { openNote } = useMargin(), toast = useToast();
  const [find, setFind] = useState(""), [colour, setColour] = useState<ColourId | "">(""), [group, setGroup] = useState(""), [tag, setTag] = useState(""), [naming, setNaming] = useState(false);
  const groupsIn = useMemo(() => [...new Set(list.map(groupOf))].sort((a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999)), [list]);
  const tags = useMemo(() => [...new Set(list.flatMap((a) => a.tags))].sort(), [list]);
  const shown = useMemo(() => { const w = find.trim().toLowerCase(); return list.filter((a) => (!colour || a.colour === colour) && (!group || groupOf(a) === group) && (!tag || a.tags.includes(tag)) && (!w || `${quoteOf(a.parts)} ${a.note} ${a.label} ${a.tags.join(" ")}`.toLowerCase().includes(w))).toSorted((a, b) => b.created - a.created); }, [list, find, colour, group, tag]);
  const del = (a: Annotation) => { void remove("annotations", a.id); toast("Highlight removed.", { label: "Undo", run: () => void put("annotations", a) }); };
  if (status === "loading") return <Page><Waiting /></Page>;
  return (
    <Page>
      <JournalTabs />
      <Head title="My Margins" art={<Scene id="margins" />}>Everything that you’ve marked or scribbled beside. Tap a passage to go back to where you were.</Head>
      {list.length === 0 && <p className="reading">There’s nothing here yet. In any passage, plan or essay, select some words, or tap a verse number. Five colours will come up, and somewhere to write.</p>}
      {list.length > 0 && (
        <div className="label space-y-4 border-b border-rule pb-6">
          <label className="block">Search your marks and notes<input type="search" value={find} onChange={(e) => setFind(e.target.value)} className="mt-1" /></label>
          <div role="group" aria-label="Colour" className="flex flex-wrap gap-2">{COLOURS.map((c) => <button key={c} type="button" className="chip" aria-pressed={colour === c} onClick={() => setColour(colour === c ? "" : c)}><span className="mr-2 inline-block h-5 w-5 rounded-[48%_52%_55%_45%] border border-current" style={{ background: `var(--hl-${c})` }} />{colours[c]}</button>)}</div>
          <div className="flex flex-wrap gap-4"><label className="min-w-40 flex-1">Where<select value={group} onChange={(e) => setGroup(e.target.value)} className="mt-1"><option value="">Everywhere</option>{groupsIn.map((g) => <option key={g}>{g}</option>)}</select></label><label className="min-w-40 flex-1">Tag<select value={tag} onChange={(e) => setTag(e.target.value)} className="mt-1" disabled={!tags.length}><option value="">{tags.length ? "Any" : "No tags yet"}</option>{tags.map((t) => <option key={t}>{t}</option>)}</select></label></div>
        </div>
      )}
      <div className="py-2"><button type="button" className="link" aria-expanded={naming} onClick={() => setNaming(!naming)}>Name the colours</button>
        {naming && <div className="label grid gap-3 pb-4 sm:grid-cols-2">{COLOURS.map((c) => <label key={c} className="flex items-center gap-3"><span className="swatch" style={{ background: `var(--hl-${c})` }} aria-hidden="true" /><input aria-label={`Name for ${colours[c]}`} defaultValue={colours[c]} maxLength={24} onChange={(e) => { const v = e.target.value.trim(); if (v) void saveSettings({ colours: { ...colours, [c]: v } }); }} /></label>)}</div>}
      </div>
      {list.length > 0 && <p role="status" className="label text-faded">{shown.length === list.length ? `${list.length} ${list.length === 1 ? "mark" : "marks"}` : `${shown.length} of ${list.length}`}</p>}
      <ol>{shown.map((a) => (
        <li key={a.id} className="border-b border-rule py-5">
          <Link href={`${a.href}&a=${a.id}`} className="block text-ink no-underline"><span className="rubric">{a.label}</span><span className="reading mt-1 block"><span className={`hl hl-${a.colour}`}>{quoteOf(a.parts)}</span></span></Link>
          {a.note && <p className="mt-3 border-l-[3px] border-berry pl-4 whitespace-pre-wrap">{a.note}</p>}
          <p className="label mt-2 text-faded">{colours[a.colour]}. {day(a.created)}{a.tags.length > 0 && <>. {a.tags.map((t) => <button key={t} type="button" className="mr-2 min-h-11 text-lapis underline underline-offset-4" onClick={() => setTag(t)}>{t}</button>)}</>}</p>
          <div className="flex gap-5"><button type="button" className="link" onClick={(e) => openNote(a.id, e.currentTarget, true)}>{a.note ? "Edit the note" : "Add a note"}</button><button type="button" className="link !text-berry" aria-label={`Delete the mark on ${a.label}`} onClick={() => del(a)}>Delete</button></div>
        </li>))}</ol>
    </Page>
  );
}
