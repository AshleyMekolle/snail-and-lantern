"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Scene } from "@/components/art/emblems";
import { Autosave } from "@/components/Autosave";
import { day, Head, Page, Waiting } from "@/components/Bits";
import { JournalTabs } from "@/components/JournalTabs";
import { ListPlayer } from "@/components/listen/Player";
import { useToast } from "@/components/Toast";
import { get, newId, now, put, remove, useAll, useOne, useStatus, type JournalEntry } from "@/lib/db";

export function Journal() {
  const q = useSearchParams(), status = useStatus(), e = q.get("e");
  if (status === "loading") return <Page><Waiting /></Page>;
  return e ? <Entry key={e} id={e} /> : <Entries />;
}
function Entries() {
  const list = useAll("journal"), router = useRouter(); const [find, setFind] = useState("");
  const shown = useMemo(() => { const w = find.toLowerCase().trim(); return list.filter((j) => !w || `${j.title} ${j.text} ${j.quote ?? ""} ${j.link?.label ?? ""}`.toLowerCase().includes(w)).toSorted((a, b) => b.created - a.created); }, [list, find]);
  return (
    <Page>
      <JournalTabs />
      <Head title="Journal" art={<Scene id="journal" />}>It stays on this device. Nobody is going to read it, so there’s no need to be good.</Head>
      <button type="button" className="btn btn-main" onClick={() => router.push(`/journal?e=${newId()}`)}>Write something</button>
      {list.length > 3 && <label className="label mt-7 block">Search what you’ve written<input type="search" value={find} onChange={(x) => setFind(x.target.value)} className="mt-1" /></label>}
      {list.length === 0 ? <p className="reading mt-8">The page is empty, which is how they all start. If you’re stuck, write down what you’re actually thinking about, and then “God, about that…”</p> : shown.length === 0 ? <p className="mt-6">Nothing with those words in it.</p> : (
        <ol className="mt-6">{shown.map((j) => <li key={j.id} className="border-b border-rule py-4"><Link href={`/journal?e=${j.id}`} className="block text-ink no-underline"><span className="rubric">{day(j.created)}{j.link ? `. ${j.link.label}` : ""}</span>{j.title && j.title !== j.link?.label && <span className="block font-title text-xl">{j.title}</span>}<span className="mt-1 line-clamp-3 block">{j.text || (j.quote ? `“${j.quote}”` : "Not written yet")}</span></Link></li>)}</ol>
      )}
    </Page>
  );
}
function Entry({ id }: { id: string }) {
  const j = useOne("journal", id), lists = useAll("playlists"), router = useRouter(), toast = useToast();
  const save = (p: Partial<JournalEntry>) => { const cur = get("journal", id); if (!cur && !Object.values(p).some((v) => v && String(v).trim())) return; void put("journal", { id, title: "", text: "", created: now(), ...cur, ...p, updated: now() }); };
  const del = () => { const keep = get("journal", id); if (!keep) return router.push("/journal"); router.push("/journal"); setTimeout(() => void remove("journal", id), 50); toast("Entry deleted.", { label: "Undo", run: () => void put("journal", keep) }); };
  const attached = lists.find((l) => l.id === j?.playlist);
  return (
    <Page>
      <p className="label mb-4"><Link href="/journal">All entries</Link></p>
      <h1 className="rubric">{day(j?.created ?? now())}</h1>
      {j?.quote && <blockquote className="reading my-4 border-l-[3px] border-marigold pl-4 italic">{j.quote}</blockquote>}
      {j?.link && <p className="label mb-4"><Link href={j.link.href}>{j.link.label}</Link></p>}
      <label className="label mt-4 block">Title, if it wants one<input defaultValue={j?.title ?? ""} onChange={(e) => save({ title: e.target.value })} className="mt-1" /></label>
      <div className="mt-4"><Autosave label="What’s on your mind" value={j?.text ?? ""} onSave={(text) => save({ text })} rows={14} /></div>
      {lists.length > 0 && <label className="label mt-3 block max-w-sm">Keep a playlist with this entry<select value={j?.playlist ?? ""} onChange={(e) => save({ playlist: e.target.value || undefined, text: j?.text ?? " " })} className="mt-1"><option value="">None</option>{lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>}
      {attached && <div className="mt-4"><ListPlayer list={attached} /></div>}
      <button type="button" className="link mt-6 !text-berry" onClick={del}>Delete this entry</button>
    </Page>
  );
}
