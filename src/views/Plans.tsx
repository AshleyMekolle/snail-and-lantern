"use client";
import Link from "next/link";
import { useState } from "react";
import { Emblem, Scene } from "@/components/art/emblems";
import { Head, Page, RuleVine } from "@/components/Bits";
import { plans } from "@/data/plans";
import { useAll, type Progress } from "@/lib/db";
import { change, facing, groups, planTitle } from "@/lib/plans";

const place = (p: Progress, total: number) => (p.status === "finished" ? "walked to the end" : `${p.status === "paused" ? "paused at" : "at"} day ${p.at + 1} of ${total}`);
export function Plans() {
  const progress = useAll("progress"), mine = useAll("customPlans");
  const [face, setFace] = useState<string | null>(null);
  const days = (id: string) => plans.find((p) => p.id === id)?.days.length ?? mine.find((c) => c.id === id)?.days.length ?? 0;
  const walking = progress.filter((p) => p.status !== "finished" && days(p.id)).sort((a, b) => Number(a.status === "paused") - Number(b.status === "paused") || b.touched - a.touched);
  const shown = face ? plans.filter((p) => p.facing.includes(face)) : null;
  const stateOf = (id: string) => { const p = progress.find((x) => x.id === id); return p ? place(p, days(id)) : `${days(id)} days`; };
  return (
    <Page wide>
      <Head title="Plans" art={<Scene id="plans" />}>Seventeen ways through, for wherever you’re starting from. Follow one, or several. The days aren’t tied to a calendar.</Head>
      {walking.length > 0 && (
        <section className="mb-10">
          <h2>You’re in the middle of</h2>
          <ul className="toc mt-2">{walking.map((p) => <li key={p.id} className="flex flex-wrap items-center gap-x-4"><Link href={`/plan?id=${p.id}`} className="row !w-auto flex-1"><span className="name">{planTitle(p.id)}</span><span className="dots" /><span className="end">{place(p, days(p.id))}</span></Link><button type="button" className="link" onClick={() => change(p.id, { status: p.status === "paused" ? "active" : "paused" })}>{p.status === "paused" ? "Continue" : "Pause"}</button></li>)}</ul>
        </section>
      )}
      <section aria-labelledby="facing" className="mb-10">
        <h2 id="facing">What are you facing?</h2>
        <div className="mt-3 flex flex-wrap gap-2">{facing.map((f) => <button key={f.id} type="button" className="chip" aria-pressed={face === f.id} onClick={() => setFace(face === f.id ? null : f.id)}>{f.line}</button>)}</div>
        <div aria-live="polite">{shown && <div className="mt-7"><p className="rubric">Someone in the Bible has been there. {shown.length === 1 ? "One plan" : `${shown.length} plans`} that might keep you company.</p><List ids={shown.map((p) => p.id)} stateOf={stateOf} /></div>}</div>
      </section>
      {!shown && groups.map((g, i) => <section key={g.id} className="mb-12">{i > 0 && <RuleVine />}<h2>{g.title}</h2><p className="text-faded">{g.line}</p><List ids={plans.filter((p) => p.group === g.id).map((p) => p.id)} stateOf={stateOf} /></section>)}
      <RuleVine />
      <section>
        <h2>Your own</h2>
        <p className="mt-1">Pick the passages, the number of days and the questions. It’s a good way to go through something with a friend.</p>
        {mine.length > 0 && <ul className="toc mt-3">{mine.map((c) => <li key={c.id} className="flex flex-wrap items-center gap-x-4"><Link href={`/plan?id=${c.id}`} className="row !w-auto flex-1"><span className="name">{c.title}</span><span className="dots" /><span className="end">{stateOf(c.id)}</span></Link><Link href={`/plan-maker?id=${c.id}`} className="link">Change it</Link></li>)}</ul>}
        <p className="mt-5"><Link href="/plan-maker" className="btn">Make a plan</Link></p>
      </section>
    </Page>
  );
}
function List({ ids, stateOf }: { ids: string[]; stateOf: (id: string) => string }) {
  return (
    <ul className="mt-5">
      {ids.map((id, i) => { const p = plans.find((x) => x.id === id)!; return (
        <li key={id} className={`flex items-start gap-5 py-5 ${i ? "border-t border-rule" : ""} ${i % 2 ? "sm:flex-row-reverse sm:text-right" : ""}`}>
          <Emblem id={id} className="h-20 w-20 shrink-0 sm:h-28 sm:w-28" />
          <div className="min-w-0 flex-1"><h3><Link href={`/plan?id=${id}`} className="!text-ink decoration-rule">{p.title}</Link></h3><p className="mt-1">{p.blurb}</p><p className="label mt-1 text-faded">{stateOf(id)}</p></div>
        </li>); })}
    </ul>
  );
}
