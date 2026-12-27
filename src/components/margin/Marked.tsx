"use client";
import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { useAll, useSettings, type Annotation } from "@/lib/db";
import { parseRich } from "@/lib/rich";
import { anchor } from "./logic";
import { useMargin } from "./Margin";

export type Mark = { id: string; colour: string; s: number; e: number; note: boolean; created: number };
/** All highlights that touch one source, by block. */
export function useMarks(src: string) {
  const list = useAll("annotations");
  return useMemo(() => {
    const m = new Map<string, { a: Annotation; p: Annotation["parts"][number] }[]>();
    for (const a of list) for (const p of a.parts) if (p.src === src) m.set(p.k, [...(m.get(p.k) ?? []), { a, p }]);
    return m;
  }, [list, src]);
}
export function resolveMarks(found: { a: Annotation; p: Annotation["parts"][number] }[] | undefined, text: string): Mark[] {
  return (found ?? []).flatMap(({ a, p }) => { const at = anchor(p, text); return at ? [{ id: a.id, colour: a.colour, s: at[0], e: at[1], note: !!a.note, created: a.created }] : []; });
}

/** A stretch of plain text that can be highlighted. `o` is where it starts inside its block. */
export function Stretch({ src, k, o, text, marks, wrap }: { src: string; k: string; o: number; text: string; marks: Mark[]; wrap?: (n: ReactNode) => ReactNode }) {
  const { openId, openNote } = useMargin();
  const { colours } = useSettings();
  const mine = marks.filter((m) => m.s < o + text.length && m.e > o);
  const cuts = [...new Set([o, o + text.length, ...mine.flatMap((m) => [Math.max(o, m.s), Math.min(o + text.length, m.e)])])].sort((a, b) => a - b);
  const body = cuts.slice(0, -1).map((s, i) => {
    const e = cuts[i + 1], t = text.slice(s - o, e - o);
    const over = mine.filter((m) => m.s <= s && m.e >= e).sort((a, b) => b.created - a.created);
    if (!over.length) return t;
    const top = over[0], first = s === top.s;
    const name = colours[top.colour as keyof typeof colours];
    return (
      <mark key={s} className={`hl hl-${top.colour}`} data-a={over.map((m) => m.id).join(" ")} data-open={over.some((m) => m.id === openId)} title={`${name}${top.note ? ", with a note" : ""}`}
        {...(first ? { tabIndex: 0, role: "button", "aria-description": `Highlighted as ${name}${top.note ? ", with a note" : ""}. Press Enter to open.` } : {})}
        onClick={(ev) => { if (window.getSelection()?.isCollapsed === false) return; if ((ev.target as Element).closest("a")) return; openNote(top.id, ev.currentTarget); }}
        onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openNote(top.id, ev.currentTarget, true); } }}>
        {t}
      </mark>
    );
  });
  return <span data-k={`${src}|${k}`} data-o={o}>{wrap ? wrap(body) : body}</span>;
}

/** A paragraph of the app's own writing: links, emphasis, highlights. */
export function Prose({ src, k, text, className, as: As = "p" }: { src: string; k: string; text: string; className?: string; as?: "p" | "div" }) {
  const runs = useMemo(() => parseRich(text), [text]);
  const plain = useMemo(() => runs.map((r) => r.text).join(""), [runs]);
  const marks = resolveMarks(useMarks(src).get(k), plain);
  const { pickElement, pending } = useMargin();
  const starts = runs.map((_, i) => runs.slice(0, i).reduce((n, r) => n + r.text.length, 0));
  return (
    <As className={`group/para relative ${className ?? ""} ${pending?.some((p) => p.src === src && p.k === k) ? "picked" : ""}`}>
      {runs.map((r, i) => (
        <Stretch key={i} src={src} k={k} o={starts[i]} text={r.text} marks={marks}
          wrap={r.href ? (n) => <Link href={r.href!} title={r.title}>{n}</Link> : r.em ? (n) => <em>{n}</em> : undefined} />
      ))}
      <button type="button" aria-label="Mark this paragraph" title="Mark this paragraph" onClick={(e) => pickElement(e.currentTarget.parentElement!, e.currentTarget)}
        className="absolute right-full top-0 mr-1 hidden h-8 w-7 text-moss opacity-0 focus-visible:opacity-100 group-hover/para:opacity-70 lg:block" style={{ fontSize: "1rem", lineHeight: 1.8, textIndent: 0 }}>¶</button>
    </As>
  );
}
