"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Scene } from "@/components/art/emblems";
import { Autosave } from "@/components/Autosave";
import { Head, Page, Trouble, Waiting } from "@/components/Bits";
import { useReturnTo } from "@/components/margin/Margin";
import { Prose } from "@/components/margin/Marked";
import { Passage } from "@/components/Scripture";
import { books } from "@/data/books";
import { useJson, type StudyNote } from "@/lib/content";
import { get, now, put, useOne, useStatus, type Worksheet } from "@/lib/db";
import { planTitle } from "@/lib/plans";
import { bookById, formatRef, overlaps, parseRef } from "@/lib/refs";

export function Study() {
  const q = useSearchParams(), status = useStatus(), { data, error, retry } = useJson<StudyNote[]>("/content/studies.json");
  if (error) return <Page><Trouble retry={retry}>The study notes haven’t been stored on your device yet, and I can’t reach them now.</Trouble></Page>;
  if (!data || status === "loading") return <Page><Waiting /></Page>;
  const note = q.get("p") ? data.find((n) => n.p === q.get("p") && n.d === Number(q.get("d"))) : undefined, r = parseRef(note?.ref ?? q.get("r") ?? "");
  if (r) return <Sheet key={formatRef(r)} at={formatRef(r)} note={note ?? data.find((n) => { const x = parseRef(n.ref); return x && formatRef(x) === formatRef(r); })} notes={data} />;
  return <Index notes={data} />;
}
function Index({ notes }: { notes: StudyNote[] }) {
  const [text, setText] = useState(""), [bad, setBad] = useState(false), router = useRouter();
  const byBook = useMemo(() => books.map((b) => ({ b, list: notes.map((n) => ({ n, r: parseRef(n.ref)! })).filter((x) => x.r.book === b.id).sort((x, y) => x.r.c1 - y.r.c1 || x.r.v1 - y.r.v1) })).filter((x) => x.list.length), [notes]);
  return (
    <Page>
      <Head title="Study notes" art={<Scene id="study" />}>Where a passage comes from, what it says, what people disagree about, and how you might live it. Then room for your own.</Head>
      <form className="label mb-2 flex items-end gap-3" onSubmit={(e) => { e.preventDefault(); const r = parseRef(text); if (r) router.push(`/study?r=${encodeURIComponent(formatRef(r))}`); else setBad(true); }}><label className="flex-1">Any passage at all<input value={text} onChange={(e) => { setText(e.target.value); setBad(false); }} placeholder="Luke 15:11-32" className="mt-1" aria-invalid={bad} /></label><button className="btn">Open</button></form>
      {bad && <Trouble>I can’t find that passage. Try the form “Luke 15:11-32”.</Trouble>}
      <p className="mb-8"><Link href="/how-to-read">How to read a passage</Link>, if you’d like the method first.</p>
      <ul className="toc">{byBook.map(({ b, list }) => <li key={b.id}><details><summary className="row flex items-baseline gap-2 py-3"><span className="name font-title text-xl">{b.name}</span><span className="dots" /><span className="end label text-faded">{list.length === 1 ? "1 passage" : `${list.length} passages`}</span></summary><ul className="pb-4">{list.map(({ n, r }) => <li key={n.p + n.d}><Link href={`/study?p=${n.p}&d=${n.d}`} className="link inline-block">{formatRef(r)}: {n.title}</Link></li>)}</ul></details></li>)}</ul>
    </Page>
  );
}
function Sheet({ at, note, notes }: { at: string; note?: StudyNote; notes: StudyNote[] }) {
  const q = useSearchParams(), r = parseRef(at)!, id = `${r.book}.${r.c1}.${r.v1}-${r.c2}.${r.v2}`, sheet = useOne("worksheets", id);
  const intro = useJson<Record<string, string[]>>("/content/books.json").data?.[r.book], near = note ? [] : notes.filter((n) => { const x = parseRef(n.ref); return x && overlaps(x, r); });
  useReturnTo(q.get("a"), true);
  const save = (p: Partial<Worksheet>) => { const cur = get("worksheets", id) ?? { id, ref: at, observe: "", interpret: "", apply: "", updated: 0 }; void put("worksheets", { ...cur, ...p, updated: now() }); };
  const src = note ? `study:${note.p}:${note.d}` : "";
  return (
    <Page>
      <p className="label mb-3"><Link href="/study">All study notes</Link></p>
      <h1>{at}</h1>
      <Passage at={at} />
      {note ? ([["context", "Where it comes from"], ["says", "What it says"], ["debated", "What is debated"], ["live", "How to live it"]] as const).map(([k, name]) => <section key={k} className="mt-7"><h2 className="!text-[1.4rem]">{name}</h2><div className="reading mt-1"><Prose src={src} k={k} text={note[k]} /></div></section>) : (
        <section className="mt-7"><h2 className="!text-[1.4rem]">About {bookById.get(r.book)!.name}</h2>
          {intro && <div className="reading mt-1"><p>{intro[0]}</p><p><b>Look for:</b> {intro[1]}</p><p><b>Debated:</b> {intro[2]}</p></div>}
          <p className="mt-3 text-faded">I haven’t written notes on exactly this passage.{near.length > 0 && " There are some for:"}</p>{near.length > 0 && <ul>{near.map((n) => <li key={n.p + n.d}><Link href={`/study?p=${n.p}&d=${n.d}`} className="link inline-block">{formatRef(parseRef(n.ref)!)}: {n.title}</Link></li>)}</ul>}</section>)}
      {note && <p className="label mt-5">From <Link href={`/plan?id=${note.p}&day=${note.d}`}>{planTitle(note.p)}, day {note.d}</Link></p>}
      <section className="mt-10 border-t-2 border-ink pt-6">
        <h2>Now you</h2><p className="mb-5 text-faded">Try to do these in order. The third is much better for having done the first.</p>
        <div className="space-y-5">
          <Autosave key={`${id}o`} label="Observe. What’s there? Who speaks, what repeats, what surprises you?" value={sheet?.observe ?? ""} onSave={(observe) => save({ observe })} />
          <Autosave key={`${id}i`} label="Interpret. What would it have meant to the first people who heard it?" value={sheet?.interpret ?? ""} onSave={(interpret) => save({ interpret })} />
          <Autosave key={`${id}a`} label="Apply. What is one thing that you could do, by when, and who with?" value={sheet?.apply ?? ""} onSave={(apply) => save({ apply })} />
        </div>
      </section>
    </Page>
  );
}
