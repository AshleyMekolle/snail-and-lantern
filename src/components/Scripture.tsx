"use client";
import { Fragment, useMemo } from "react";
import { passageLines, useBook, type BibleBook } from "@/lib/content";
import { bookById, formatRef, parseRef, refHref, type Ref } from "@/lib/refs";
import type { Part } from "@/lib/db";
import Link from "next/link";
import { useMargin } from "./margin/Margin";
import { resolveMarks, Stretch, useMarks, type Mark } from "./margin/Marked";
import { Trouble } from "./Bits";

function verseParts(book: BibleBook, r: Ref): Part[] {
  const parts: Part[] = [];
  for (const l of passageLines(book, r)) for (const p of l.pieces) if ("text" in p && p.v > 0) {
    const src = `bible:${book.id}.${l.c}`, last = parts[parts.length - 1];
    if (last && last.src === src && last.k === String(p.v)) { last.q += p.text; last.e += p.text.length; }
    else parts.push({ src, k: String(p.v), s: p.o, e: p.o + p.text.length, q: p.text });
  }
  return parts;
}
/** One chapter's worth of a passage. Every verse number is a button that marks the verse; hold Shift (or press a second one) to take in more. */
function Chapter({ book, r, aim, notes }: { book: BibleBook; r: Ref; aim?: [number, number]; notes: boolean }) {
  const src = `bible:${book.id}.${r.c1}`;
  const lines = useMemo(() => passageLines(book, r), [book, r]);
  const found = useMarks(src);
  const { pickParts, pending } = useMargin();
  const texts = useMemo(() => { const m = new Map<number, string>(); for (const b of passageLines(book, { ...r, v1: 1, v2: 999 })) for (const p of b.pieces) if ("text" in p) m.set(p.v, (m.get(p.v) ?? "") + p.text); return m; }, [book, r]);
  const marks = useMemo(() => { const m = new Map<number, Mark[]>(); for (const [k, v] of found) m.set(+k, resolveMarks(v, texts.get(+k) ?? "")); return m; }, [found, texts]);
  const pick = (v: number, from: HTMLElement, extend: boolean) => {
    const first = extend && pending?.[0]?.src === src ? +pending[0].k : v;
    pickParts(verseParts(book, { ...r, v1: Math.min(first, v), v2: Math.max(first, v) }), from);
  };
  const picked = useMemo(() => new Set(pending?.filter((p) => p.src === src).map((p) => +p.k)), [pending, src]);
  const footnotes = lines.flatMap((l) => l.pieces).flatMap((p) => ("note" in p ? [p.note] : []));
  const id = `${book.id}-${r.c1}`; const noteAt = new Map(lines.flatMap((l, i) => l.pieces.map((p, j) => [`${i}.${j}`, p] as const)).filter(([, p]) => "note" in p).map(([k], n) => [k, n]));
  return (
    <>
      {lines.map((l, i) => (
        <div key={i} className={l.t}>
          {l.pieces.map((p, j) => {
            if ("start" in p) return <button key={j} type="button" id={`${id}-${p.start}`} className="vn" aria-label={`Verse ${p.start}. Mark this verse`} title="Mark this verse. Hold Shift to add more verses." onClick={(e) => pick(p.start, e.currentTarget, e.shiftKey)}>{p.start}</button>;
            if ("note" in p) { if (!notes) return null; const n = noteAt.get(`${i}.${j}`)!; return <a key={j} id={`${id}-back-${n}`} href={`#${id}-note-${n}`} className="fn" aria-label={`Footnote ${n + 1}`}>{String.fromCharCode(97 + (n % 26))}</a>; }
            if (p.v < 0) return <Fragment key={j}>{p.text}</Fragment>;
            const t = <Stretch key={j} src={src} k={String(p.v)} o={p.o} text={p.text} marks={marks.get(p.v) ?? []} />;
            return <span key={j} className={picked.has(p.v) ? "picked" : aim && p.v >= aim[0] && p.v <= aim[1] ? "aim" : undefined}>{t}</span>;
          })}
        </div>
      ))}
      {notes && footnotes.length > 0 && (
        <ol className="label mt-8 border-t border-rule pt-3 text-faded" aria-label="Translators’ footnotes">
          {footnotes.map((n, i) => <li key={i} id={`${id}-note-${i}`} className="mt-1"><a href={`#${id}-back-${i}`} aria-label="Back to the text" className="mr-2 font-bold">{String.fromCharCode(97 + (i % 26))}</a>{n}</li>)}
        </ol>
      )}
    </>
  );
}
export function BibleText({ r, aim, notes = false }: { r: Ref; aim?: [number, number]; notes?: boolean }) {
  const { data, error, retry } = useBook(r.book);
  const parts = useMemo(() => { const out: Ref[] = []; const b = bookById.get(r.book)!; for (let c = r.c1; c <= r.c2; c++) out.push({ book: r.book, c1: c, c2: c, v1: c === r.c1 ? r.v1 : 1, v2: c === r.c2 ? r.v2 : b.verses[c - b.first] }); return out; }, [r]);
  if (error) return <Trouble retry={retry}>This book has not been stored on your device yet, and I can’t reach it now.</Trouble>;
  if (!data) return <p className="label text-faded" role="status">Turning to {formatRef(r)}</p>;
  return <div className="scripture reading">{parts.map((x) => <Fragment key={x.c1}>{parts.length > 1 && <div className="h">Chapter {x.c1}</div>}<Chapter book={data} r={x} aim={aim} notes={notes} /></Fragment>)}</div>;
}
/** A passage quoted inside a plan, essay or prayer, with its reference underneath. The words always come from the stored Bible. */
export function Passage({ at, quiet }: { at: string; quiet?: boolean }) {
  const r = useMemo(() => parseRef(at), [at]);
  if (!r) return <Trouble>{at} is not a reference I can find.</Trouble>;
  return (
    <figure className={quiet ? "" : "my-6 border-l-[3px] border-lapis pl-4 sm:pl-6"}>
      <BibleText r={r} />
      <figcaption className="label mt-2"><Link href={refHref(r)}>{formatRef(r)}</Link>, World English Bible</figcaption>
    </figure>
  );
}
