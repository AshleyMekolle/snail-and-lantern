"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Hand } from "@/components/art/icons";
import { Autosave } from "@/components/Autosave";
import { Page, RuleVine, Trouble, Waiting } from "@/components/Bits";
import { useReturnTo } from "@/components/margin/Margin";
import { Prose } from "@/components/margin/Marked";
import { Passage } from "@/components/Scripture";
import { useJson, type Essay as E, type Quote } from "@/lib/content";
import { get, now, put, useOne, useStatus } from "@/lib/db";

export function Essay() {
  const q = useSearchParams(), status = useStatus(), { data, error, retry } = useJson<{ essays: E[]; quotes: Record<string, Quote> }>("/content/essays.json");
  const i = data?.essays.findIndex((x) => x.id === q.get("id")) ?? -1, e = data?.essays[i], entry = `write:essay:${e?.id}`, written = useOne("journal", entry);
  useReturnTo(q.get("a"), !!e && status === "ready");
  if (error) return <Page><Trouble retry={retry}>The essays haven’t been stored on your device yet, and I can’t reach them now.</Trouble></Page>;
  if (!data || status === "loading") return <Page><Waiting>Finding the page</Waiting></Page>;
  if (!e) return <Page><Trouble>I haven’t written that one.</Trouble><Link href="/questions">The ones I have</Link></Page>;
  const src = `essay:${e.id}`, next = data.essays[(i + 1) % data.essays.length];
  const save = (text: string) => { const cur = get("journal", entry); if (!text.trim() && !cur) return; void put("journal", { id: entry, title: e.title, text, quote: e.question, link: { label: e.title, href: `/essay?id=${e.id}` }, created: cur?.created ?? now(), updated: now() }); };
  return (
    <Page>
      <p className="label mb-3"><Link href="/questions">The Big Questions</Link></p>
      <h1>{e.title}</h1><p className="mt-3 mb-8 text-[1.08rem] text-faded">{e.blurb}</p>
      <div className="reading">{e.blocks.map((b, n) => {
        if (b.t === "h") return <h2 key={n} className="mt-9 mb-3 !text-[1.35em]">{b.s}</h2>;
        if (b.t === "verse") return <Passage key={n} at={b.s} />;
        if (b.t === "quote") { const x = data.quotes[b.s]; return <figure key={n} className="my-7 border-l-[3px] border-marigold pl-4 sm:pl-6"><blockquote className="font-title text-[1.25em] leading-snug"><Prose src={src} k={`b${n}`} text={x.text} /></blockquote><figcaption className="label mt-2 text-faded">{x.who}. <a href={`https://www.gutenberg.org/ebooks/${x.gutenberg}`} target="_blank" rel="noopener noreferrer">{x.work}</a>, translated by {x.translator}</figcaption></figure>; }
        return <Prose key={n} src={src} k={`b${n}`} text={b.s} as="div" className={`para ${n === 0 ? "initial" : ""} ${e.blocks[n - 1]?.t === "p" ? "" : "!mt-0"}`} />;
      })}</div>
      <RuleVine />
      <p className="rubric mb-1 flex items-center gap-2"><Hand /> A question to sit with</p>
      <div className="reading mb-3 font-title text-[1.35rem] leading-snug"><Prose src={src} k="question" text={e.question} /></div>
      <Autosave key={entry} label="Your answer" hideLabel value={written?.text ?? ""} onSave={save} placeholder="Or don’t answer it yet." />
      <p className="mt-6">Next: <Link href={`/essay?id=${next.id}`}>{next.title}</Link></p>
    </Page>
  );
}
