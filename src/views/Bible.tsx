"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DownIcon, RibbonIcon } from "@/components/art/icons";
import { Scene } from "@/components/art/emblems";
import { Head, Page, RuleVine, Trouble, Waiting } from "@/components/Bits";
import { useReturnTo } from "@/components/margin/Margin";
import { BibleText } from "@/components/Scripture";
import { books, type Book } from "@/data/books";
import { bibleUrl, loadJson, passageLines, useBook, useJson, type BibleBook, type StudyNote } from "@/lib/content";
import { now, put, remove, saveSettings, useAll, useSettings, useStatus } from "@/lib/db";
import { bookById, formatRef, overlaps, parseRef, refHref } from "@/lib/refs";

export function Bible() {
  const q = useSearchParams();
  const b = bookById.get(q.get("b") ?? ""), c = Number(q.get("c") ?? b?.first ?? 1);
  if (q.get("q") !== null) return <Search key={q.get("q")} q={q.get("q")!} />;
  if (b && b.verses[c - b.first]) return <Chapter key={`${b.id}.${c}`} b={b} c={c} />;
  return <Contents picked={b?.id} />;
}
function Find({ start = "" }: { start?: string }) {
  const router = useRouter();
  const [text, setText] = useState(start);
  return (
    <form role="search" className="mb-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); const t = text.trim(); if (!t) return; const r = parseRef(t); router.push(r ? refHref(r) : `/bible?q=${encodeURIComponent(t)}`); }}>
      <label className="flex-1"><span className="sr-only">Words, or a reference such as Mark 4:38</span><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Words, or Mark 4:38" enterKeyHint="search" /></label>
      <button className="btn">Find</button>
    </form>
  );
}
const parts: { id: Book["section"]; title: string; note?: string }[] = [
  { id: "ot", title: "Old Testament" }, { id: "nt", title: "New Testament" },
  { id: "dc", title: "The books between", note: "Catholic and Orthodox churches read most of these as Scripture, though their lists differ. Anglicans and Lutherans often read them for wisdom and not for doctrine. Most other Protestants leave them out. They’re here so that you can see for yourself." },
];
function Contents({ picked }: { picked?: string }) {
  const [open, setOpen] = useState(picked ?? "");
  const marks = useAll("bookmarks"), { last } = useSettings();
  const lastBook = last && bookById.get(last.b);
  return (
    <Page>
      <Head title="The Bible" art={<Scene id="bible" />}>The whole World English Bible, kept on your device.</Head>
      <Find />
      {lastBook && <p className="mb-2"><Link href={`/bible?b=${last.b}&c=${last.c}`}>Go back to {lastBook.name} {last.c}</Link></p>}
      {marks.length > 0 && <section className="mb-8"><h2 className="rubric !text-[1rem]">Ribbons</h2><ul className="mt-1 flex flex-wrap gap-x-5">{marks.toSorted((a, z) => z.created - a.created).map((m) => <li key={m.id}><Link className="link inline-block" href={`/bible?b=${m.book}&c=${m.c}`}>{bookById.get(m.book)?.name} {m.c}</Link></li>)}</ul></section>}
      {parts.map((p) => (
        <section key={p.id} className="mb-10">
          <h2 className="mb-1">{p.title}</h2>{p.note && <p className="mb-2 text-faded">{p.note}</p>}
          <ul className="toc">
            {books.filter((b) => b.section === p.id).map((b) => (
              <li key={b.id}>
                <button type="button" className="row" aria-expanded={open === b.id} onClick={() => setOpen(open === b.id ? "" : b.id)}><span className="name">{b.name}</span><span className="dots" aria-hidden="true" /><span className="end">{b.verses.length === 1 ? "1 chapter" : `${b.verses.length} chapters`}</span></button>
                {open === b.id && <Opened b={b} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Page>
  );
}
function Opened({ b }: { b: Book }) {
  const { data } = useJson<Record<string, string[]>>("/content/books.json");
  const i = data?.[b.id];
  return (
    <div className="pb-5">
      {i && <><p>{i[0]}</p><p className="mt-2"><span className="rubric">Look for. </span>{i[1]}</p><p className="mt-2"><span className="rubric">Debated. </span>{i[2]}</p></>}
      <ol className="mt-3 flex flex-wrap gap-1" aria-label={`Chapters of ${b.name}`}>{b.verses.map((_, n) => <li key={n}><Link href={`/bible?b=${b.id}&c=${n + b.first}`} className="label grid h-11 min-w-11 place-items-center rounded-[40%_50%_45%_52%] px-1 no-underline hover:bg-wash">{n + b.first}</Link></li>)}</ol>
    </div>
  );
}
function Chapter({ b, c }: { b: Book; c: number }) {
  const q = useSearchParams(), status = useStatus(), { size } = useSettings();
  const aim = useMemo(() => { const m = q.get("v")?.match(/^(\d+)(?:-(\d+))?$/); return m ? ([+m[1], +(m[2] ?? m[1])] as [number, number]) : undefined; }, [q]);
  const r = useMemo(() => ({ book: b.id, c1: c, c2: c, v1: 1, v2: b.verses[c - b.first] }), [b, c]);
  const { data } = useBook(b.id);
  const marks = useAll("bookmarks"), id = `${b.id}.${c}`, ribbon = marks.find((m) => m.id === id);
  const notes = useJson<StudyNote[]>("/content/studies.json").data;
  const near = useMemo(() => notes?.filter((n) => { const x = parseRef(n.ref); return x && overlaps(x, r); }), [notes, r]);
  useReturnTo(q.get("a"), !!data && status === "ready");
  useEffect(() => { if (status === "ready") void saveSettings({ last: { b: b.id, c } }); }, [b.id, c, status]);
  useEffect(() => { if (!data || !aim || q.get("a")) return; const el = document.getElementById(`${b.id}-${c}-${aim[0]}`); el?.scrollIntoView({ block: "center" }); }, [data, aim, b.id, c, q]);
  const step = (d: number) => { const n = c + d; if (b.verses[n - b.first]) return { b, c: n }; const nb = books[books.indexOf(b) + d]; return nb && { b: nb, c: d > 0 ? nb.first : nb.first + nb.verses.length - 1 }; };
  const prev = step(-1), next = step(1);
  const title = b.id === "PSA" ? `Psalm ${c}` : `${b.name} ${c}`;
  return (
    <Page>
      <header className="mb-6">
        <div className="label flex flex-wrap items-center justify-between gap-x-4">
          <Link href={`/bible?b=${b.id}`} className="link inline-flex items-center gap-1">All books <DownIcon /></Link>
          <div className="flex items-center gap-1">
            <button type="button" className="h-11 w-11 text-base" aria-label="Smaller text" disabled={size <= 0} onClick={() => void saveSettings({ size: size - 1 })}>A</button>
            <button type="button" className="h-11 w-11 text-2xl" aria-label="Larger text" disabled={size >= 4} onClick={() => void saveSettings({ size: size + 1 })}>A</button>
            <button type="button" className="grid h-11 w-11 place-items-center" aria-pressed={!!ribbon} aria-label={ribbon ? "Take the ribbon out" : "Put a ribbon here"} title={ribbon ? "Take the ribbon out" : "Put a ribbon here"} onClick={() => void (ribbon ? remove("bookmarks", id) : put("bookmarks", { id, book: b.id, c, created: now() }))}><RibbonIcon on={!!ribbon} /></button>
          </div>
        </div>
        <h1>{title}</h1>
        {near && near.length > 0 && <details className="mt-3"><summary className="label inline-block min-h-11 py-2 text-lapis underline underline-offset-4">{near.length === 1 ? "Study notes for part of this chapter" : `Study notes for ${near.length} passages in this chapter`}</summary><ul>{near.map((n) => <li key={n.p + n.d}><Link href={`/study?p=${n.p}&d=${n.d}`} className="link inline-block">{formatRef(parseRef(n.ref)!)}: {n.title}</Link></li>)}</ul></details>}
      </header>
      <BibleText r={r} aim={aim} notes />
      <RuleVine />
      <nav aria-label="Chapters" className="flex justify-between gap-4">
        {prev ? <Link className="link" href={`/bible?b=${prev.b.id}&c=${prev.c}`}>Back to {prev.b.name} {prev.c}</Link> : <span />}
        {next && <Link className="link text-right" href={`/bible?b=${next.b.id}&c=${next.c}`}>On to {next.b.name} {next.c}</Link>}
      </nav>
      <p className="label mt-4"><Link href={`/study?r=${encodeURIComponent(title)}`}>Study this chapter for yourself</Link></p>
    </Page>
  );
}

type Verse = { b: Book; c: number; v: number; text: string; flat: string };
const flat = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}' ]/gu, " ").replace(/\s+/g, " ").trim();
let index: Promise<Verse[]> | null = null;
const makeIndex = () => (index ??= Promise.all(books.map(async (b) => {
  const data = await loadJson<BibleBook>(bibleUrl(b.id)); const out: Verse[] = [];
  b.verses.forEach((n, i) => { const c = b.first + i, m = new Map<number, string>(); for (const l of passageLines(data, { book: b.id, c1: c, c2: c, v1: 1, v2: n })) for (const p of l.pieces) if ("text" in p && p.v > 0) m.set(p.v, (m.get(p.v) ?? "") + p.text); for (const [v, text] of m) out.push({ b, c, v, text: text.trim(), flat: ` ${flat(text)} ` }); });
  return out;
})).then((x) => x.flat()).catch((e) => { index = null; throw e; }));
function Search({ q }: { q: string }) {
  const [found, setFound] = useState<Verse[] | null>(null), [bad, setBad] = useState(false), [part, setPart] = useState<string>("all"), [shown, setShown] = useState(60), [again, setAgain] = useState(0);
  const phrase = /^["“].*["”]$/.test(q.trim()); const words = useMemo(() => (phrase ? [flat(q)] : flat(q).split(" ")).filter(Boolean), [q, phrase]);
  useEffect(() => { let live = true; makeIndex().then((all) => { if (live) { setBad(false); setFound(words.length ? all.filter((v) => words.every((w) => (phrase ? v.flat.includes(` ${w} `) : v.flat.includes(` ${w}`)))) : []); } }, () => live && setBad(true)); return () => { live = false; }; }, [words, phrase, again]);
  const list = found?.filter((v) => part === "all" || v.b.section === part || v.b.id === part) ?? [];
  const perBook = useMemo(() => { const m = new Map<string, number>(); found?.forEach((v) => m.set(v.b.id, (m.get(v.b.id) ?? 0) + 1)); return m; }, [found]);
  return (
    <Page>
      <Head title="Find" over={<Link href="/bible" className="!text-berry">The Bible</Link>} />
      <Find start={q} />
      {bad ? <Trouble retry={() => setAgain(again + 1)}>Some books aren’t stored on your device yet, so I can’t search them all. Try again when you’re online.</Trouble> : !found ? <Waiting>Looking through every book</Waiting> : (
        <>
          <p role="status">{found.length === 0 ? <>Nothing in this translation has {phrase ? "exactly that" : "all of those words in one verse"}. Try fewer words, or another way of saying it: this Bible has “loving kindness” where others have “mercy”.</> : `${found.length.toLocaleString()} ${found.length === 1 ? "verse" : "verses"}${phrase ? "" : ". Put quotation marks round words to find them side by side"}.`}</p>
          {found.length > 0 && <label className="label mt-4 block max-w-xs">Look in<select value={part} onChange={(e) => { setPart(e.target.value); setShown(60); }} className="mt-1"><option value="all">Everywhere</option>{parts.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}{books.filter((b) => perBook.has(b.id)).map((b) => <option key={b.id} value={b.id}>{b.name} ({perBook.get(b.id)})</option>)}</select></label>}
          <ol className="mt-6">{list.slice(0, shown).map((v) => <li key={`${v.b.id}${v.c}.${v.v}`} className="border-b border-rule py-4"><Link href={`/bible?b=${v.b.id}&c=${v.c}&v=${v.v}`} className="rubric !text-berry">{v.b.id === "PSA" ? "Psalm" : v.b.name} {v.c}:{v.v}</Link><p className="mt-1"><Lit text={v.text} words={phrase ? [q.trim().slice(1, -1)] : words} /></p></li>)}</ol>
          {list.length > shown && <button type="button" className="btn mt-6" onClick={() => setShown(shown + 100)}>Show more</button>}
        </>
      )}
    </Page>
  );
}
function Lit({ text, words }: { text: string; words: string[] }) {
  const re = new RegExp(`(?<!\\p{L})(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/['’]/g, "['’]")).join("|")})`, "giu");
  const bits = text.split(re);
  return <>{bits.map((x, i) => (i % 2 ? <b key={i} className="underline decoration-marigold decoration-2 underline-offset-4">{x}</b> : x))}</>;
}
