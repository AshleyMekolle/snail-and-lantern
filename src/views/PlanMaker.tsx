"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { DownIcon, UpIcon } from "@/components/art/icons";
import { Emblem } from "@/components/art/emblems";
import { Page, Waiting } from "@/components/Bits";
import { useToast } from "@/components/Toast";
import { get, newId, now, put, remove, useStatus, type CustomDay } from "@/lib/db";
import { bookById, formatRef, lastVerse, parseRef } from "@/lib/refs";

export function PlanMaker() {
  const q = useSearchParams(), status = useStatus();
  return status === "loading" ? <Page><Waiting /></Page> : <Maker key={q.get("id")} id={q.get("id")} />;
}
const blank = (): CustomDay & { key: string } => ({ key: newId(), passage: "", title: "", question: "" });
function Maker({ id }: { id: string | null }) {
  const old = id ? get("customPlans", id) : undefined;
  const [title, setTitle] = useState(old?.title ?? ""), [note, setNote] = useState(old?.note ?? "");
  const [days, setDays] = useState(() => old?.days.map((d) => ({ ...d, key: newId() })) ?? [blank()]);
  const [tried, setTried] = useState(false), [split, setSplit] = useState(""), [count, setCount] = useState(7);
  const router = useRouter(), toast = useToast();
  const edit = (k: string, p: Partial<CustomDay>) => setDays(days.map((d) => (d.key === k ? { ...d, ...p } : d)));
  const move = (i: number, d: number) => { const n = [...days]; [n[i], n[i + d]] = [n[i + d], n[i]]; setDays(n); };
  const bad = (d: CustomDay) => !parseRef(d.passage);
  const whole = parseRef(split);
  const fill = () => {
    if (!whole) return; const b = bookById.get(whole.book)!; const verses: [number, number][] = [];
    for (let c = whole.c1; c <= whole.c2; c++) for (let v = c === whole.c1 ? whole.v1 : 1; v <= (c === whole.c2 ? whole.v2 : lastVerse(b, c)); v++) verses.push([c, v]);
    const n = Math.min(count, verses.length), chapters = whole.c2 - whole.c1 + 1;
    const cuts = chapters >= n ? Array.from({ length: n }, (_, i) => [whole.c1 + Math.round((i * chapters) / n), whole.c1 + Math.round(((i + 1) * chapters) / n) - 1]).map(([a, z]) => ({ book: whole.book, c1: a, v1: 1, c2: z, v2: lastVerse(b, z) }))
      : Array.from({ length: n }, (_, i) => { const a = verses[Math.round((i * verses.length) / n)], z = verses[Math.round(((i + 1) * verses.length) / n) - 1]; return { book: whole.book, c1: a[0], v1: a[1], c2: z[0], v2: z[1] }; });
    setDays([...days.filter((d) => d.passage || d.question || d.title), ...cuts.map((r) => ({ ...blank(), passage: formatRef(r) }))]); setSplit("");
  };
  const save = async () => {
    setTried(true); if (!title.trim() || days.some(bad)) { requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    const pid = old?.id ?? `my-${newId()}`;
    await put("customPlans", { id: pid, title: title.trim(), note: note.trim(), created: old?.created ?? now(), days: days.map((d) => ({ passage: formatRef(parseRef(d.passage)!), title: d.title.trim(), question: d.question.trim() })) });
    router.push(`/plan?id=${pid}`);
  };
  const del = async () => { const keep = old!, prog = get("progress", keep.id); await remove("customPlans", keep.id); if (prog) await remove("progress", keep.id); router.push("/plans"); toast("Plan deleted.", { label: "Undo", run: () => { void put("customPlans", keep); if (prog) void put("progress", prog); } }); };
  return (
    <Page>
      <Emblem id="custom" className="h-24 w-24" />
      <h1 className="mt-2">{old ? "Change your plan" : "Make a plan"}</h1>
      <div className="mt-6 space-y-4">
        <label className="label block">What shall we call it?<input value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={tried && !title.trim()} className="mt-1" placeholder="Ruth, with Hannah on Thursdays" />{tried && !title.trim() && <span className="text-berry">It needs a name.</span>}</label>
        <label className="label block">Why are you doing it? You may be glad of this later.<textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="mt-1" /></label>
      </div>
      <fieldset className="mt-8 border-l-[3px] border-moss pl-4"><legend className="sr-only">Share out a longer passage</legend>
        <p className="font-title text-xl">Share out a longer passage</p>
        <div className="label mt-2 flex flex-wrap items-end gap-3"><label className="min-w-40 flex-1">Passage<input value={split} onChange={(e) => setSplit(e.target.value)} placeholder="Ruth 1-4" className="mt-1" /></label><label className="w-24">Days<input type="number" min={1} max={90} value={count} onChange={(e) => setCount(Math.max(1, Math.min(90, +e.target.value || 1)))} className="mt-1" /></label><button type="button" className="btn" disabled={!whole} onClick={fill}>Share it out</button></div>
      </fieldset>
      <h2 className="mt-9">The days</h2>
      <ol>
        {days.map((d, i) => (
          <li key={d.key} className="border-b border-rule py-5">
            <div className="flex items-center justify-between"><p className="rubric">Day {i + 1}</p><div className="flex">
              <button type="button" className="grid h-11 w-11 place-items-center" aria-label={`Move day ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, -1)}><UpIcon /></button>
              <button type="button" className="grid h-11 w-11 place-items-center" aria-label={`Move day ${i + 1} later`} disabled={i === days.length - 1} onClick={() => move(i, 1)}><DownIcon /></button>
              <button type="button" className="link" aria-label={`Remove day ${i + 1}`} disabled={days.length === 1} onClick={() => setDays(days.filter((x) => x.key !== d.key))}>Remove</button></div></div>
            <div className="label grid gap-3 sm:grid-cols-2">
              <label>Passage<input value={d.passage} onChange={(e) => edit(d.key, { passage: e.target.value })} aria-invalid={(tried || d.passage.length > 5) && bad(d)} placeholder="Ruth 1:1-18" className="mt-1" />{(tried || d.passage.length > 5) && bad(d) && <span className="text-berry">I can’t find that. Try the form “Ruth 1:1-18”.</span>}</label>
              <label>Title, if you like<input value={d.title} onChange={(e) => edit(d.key, { title: e.target.value })} className="mt-1" /></label>
              <label className="sm:col-span-2">A question to write about<textarea rows={2} value={d.question} onChange={(e) => edit(d.key, { question: e.target.value })} className="mt-1" /></label>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex flex-wrap items-center gap-4"><button type="button" className="btn" onClick={() => setDays([...days, blank()])}>Add a day</button><button type="button" className="btn btn-main" onClick={save}>Save the plan</button>{old ? <button type="button" className="link !text-berry" onClick={del}>Delete it</button> : <Link href="/plans" className="link">Leave it</Link>}</div>
    </Page>
  );
}
