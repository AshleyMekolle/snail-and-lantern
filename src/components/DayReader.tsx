"use client";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { useJson, type PlanDay } from "@/lib/content";
import { get, now, put, saveSettings, useOne, useSettings } from "@/lib/db";
import { change, finishDay, useActive, type AnyPlan } from "@/lib/plans";
import { formatRef, parseRef } from "@/lib/refs";
import { Autosave } from "./Autosave";
import { Trouble, Waiting } from "./Bits";
import { AttachedList } from "./listen/Player";
import { Prose } from "./margin/Marked";
import { Passage } from "./Scripture";
import { Garden } from "./art/Garden";
import { Hand } from "./art/icons";

/** One of the four stones on the path. The path runs down the margin and joins them. */
function Stone({ n, name, time, children, last }: { n: number; name: string; time?: string; children: ReactNode; last?: boolean }) {
  const bend = n % 2 ? "M20 0C4 25 36 60 20 100" : "M20 0C36 30 4 70 20 100";
  return (
    <section aria-labelledby={`stone-${n}`} className="relative pb-12 pl-12 sm:pl-16">
      {!last && <svg className="absolute top-9 bottom-0 left-0 h-[calc(100%-2.25rem)] w-10" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><path d={bend} fill="none" stroke="var(--stone)" strokeWidth="9" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeDasharray="1 17" /></svg>}
      <svg className="absolute top-0 left-0" width="40" height="38" viewBox="0 0 40 38" aria-hidden="true"><path d={["", "M5 20C4 8 14 3 23 4 33 5 38 13 36 23 34 32 24 35 15 34 8 33 5 28 5 20Z", "M4 17C6 6 18 2 28 6 37 10 38 22 32 29 25 36 12 35 7 29 4 26 3 21 4 17Z", "M6 14C11 3 26 2 33 9 39 17 36 28 28 33 18 37 7 33 4 25 3 21 4 17 6 14Z", "M3 21C3 9 12 3 22 3 32 4 37 11 37 20 36 30 28 35 19 35 10 35 4 30 3 21Z"][n]} fill="var(--stone)" stroke="var(--ink)" strokeWidth="1.400" /><text x="20" y="26" textAnchor="middle" fontSize="19" fill="var(--ink)" className="stepnum">{n}</text></svg>
      <h2 id={`stone-${n}`} className="mb-3 flex items-baseline gap-3 pt-0.5">{name}{time && <span className="label text-faded">{time}</span>}</h2>
      {children}
    </section>
  );
}

export function DayReader({ plan, day, today, onClosed }: { plan: AnyPlan; day: number; today?: boolean; onClosed?: (c: boolean) => void }) {
  const { minutes } = useSettings();
  const progress = useOne("progress", plan.id);
  const { data, error, retry } = useJson<{ days: PlanDay[] }>(plan.custom ? null : `/content/plans/${plan.id}.json`);
  const own = useOne("customPlans", plan.id);
  const d: Partial<PlanDay> & { title: string; passage: string } | undefined = plan.custom ? own && own.days[day] && { ...own.days[day], ask: own.days[day].question } : data?.days[day];
  const src = `plan:${plan.id}:${day + 1}`, entry = `write:${plan.id}:${day + 1}`;
  const written = useOne("journal", entry);
  // The day that was just finished. Finishing moves the plan on, so `day` may already be tomorrow.
  const [closed, setClosed] = useState<number | null>(null);
  const active = useActive();
  const passage = d?.passage;
  const place = useMemo(() => { const r = passage && parseRef(passage); return r ? formatRef(r) : passage; }, [passage]);
  if (error) return <Trouble retry={retry}>This plan hasn’t been stored on your device yet, and I can’t reach it now.</Trouble>;
  if (!d) return <Waiting>Finding your place</Waiting>;
  const short = minutes === 5, long = minutes === 30;
  const total = plan.days.length, done = progress?.done.includes(day);
  const saveWriting = (text: string) => { const cur = get("journal", entry); if (!text.trim() && !cur) return; void put("journal", { id: entry, title: `${plan.title}, day ${day + 1}`, text, quote: d.ask, link: { label: `${plan.title}, day ${day + 1}`, href: `/plan?id=${plan.id}&day=${day + 1}` }, created: cur?.created ?? now(), updated: now() }); };
  const finish = (how: "done" | "skipped") => { void finishDay(plan.id, day, total, how); setClosed(day); onClosed?.(true); window.scrollTo({ top: 0 }); };

  if (closed !== null) return <Closing garden={!today} plan={plan} day={closed} last={closed === total - 1} onStay={() => { setClosed(null); onClosed?.(false); }} others={active.filter((p) => p.id !== plan.id).length} />;
  return (
    <article>
      <header className="mb-6">
        <p className="rubric">{today ? <Link href={`/plan?id=${plan.id}`} className="!text-berry">{plan.title}</Link> : plan.title}, day {day + 1} of {total}</p>
        <h1 className="mt-1">{d.title || place}</h1>
        <fieldset className="mt-5"><legend className="label text-faded">How long have you got?</legend>
          <div className="mt-2 flex flex-wrap gap-2">{([5, 15, 30] as const).map((m) => <button key={m} type="button" className="chip" aria-pressed={minutes === m} onClick={() => void saveSettings({ minutes: m })}>{m} minutes</button>)}</div>
        </fieldset>
        <AttachedList slot={`plan:${plan.id}`} name="this plan" />
      </header>

      <Stone n={1} name="Read">
        <Passage at={short && d.short ? d.short : d.passage} quiet />
        {short && d.short && d.short !== d.passage && <p className="label mt-2"><Link href={`/plan?id=${plan.id}&day=${day + 1}&whole=1`} onClick={(e) => { e.preventDefault(); void saveSettings({ minutes: 15 }); }}>Read the whole passage, {place}</Link></p>}
      </Stone>

      <Stone n={2} name="Think">
        {d.text && (short
          ? <details className="mb-5"><summary className="label min-h-11 py-2 text-lapis underline underline-offset-4">Read today’s reflection, about two minutes</summary><Reflection src={src} text={d.text} /></details>
          : <Reflection src={src} text={d.text} />)}
        {!short && d.life && <aside className="reading my-7 border-y border-rule py-4 italic"><p className="rubric mb-1 not-italic">Somewhere today</p><Prose src={src} k="life" text={d.life} /></aside>}
        {long && d.context && <StudyBits src={`study:${plan.id}:${day + 1}`} d={d} href={`/study?p=${plan.id}&d=${day + 1}`} />}
        {d.ask && <div className="mt-6"><p className="rubric mb-1 flex items-center gap-2"><Hand /> To write about</p><div className="reading mb-3"><Prose src={src} k="ask" text={d.ask} /></div></div>}
        <Autosave key={entry} label={d.ask ? "Your answer" : "Anything you noticed"} hideLabel value={written?.text ?? ""} onSave={saveWriting} rows={short ? 3 : 5} placeholder="Only you will see this." />
      </Stone>

      <Stone n={3} name="Pray">
        {d.pray ? <div className="reading"><Prose src={src} k="pray" text={d.pray} /></div> : <p className="reading">Go back to the passage. Tell God which line stayed with you and why, as plainly as you would tell a friend. Then be quiet for as long as you were talking.</p>}
        {long && <p className="mt-4 text-faded">Then leave some room. Put the phone face down for five minutes and don’t try to have thoughts.</p>}
        <p className="label mt-3"><Link href="/wordless">I have no words today</Link></p>
      </Stone>

      <Stone n={4} name="Do" last>
        {d.do ? <div className="reading"><Prose src={src} k="do" text={d.do} /></div> : <p className="reading">Tell one person what you read, or do one thing that it asks for. Small counts.</p>}
      </Stone>

      <footer className="border-t border-rule pt-6">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-main" onClick={() => finish("done")}>{done ? "Finish again" : "That’s enough for today"}</button>
          <button type="button" className="link" onClick={() => finish("skipped")}>Skip this day</button>
          {!today && progress && progress.at !== day && <button type="button" className="link" onClick={() => change(plan.id, { at: day, status: "active" })}>Make this my place</button>}
        </div>
      </footer>
    </article>
  );
}
const Reflection = ({ src, text }: { src: string; text: string[] }) => <div className="reading">{text.map((p, i) => <Prose key={i} src={src} k={`p${i}`} text={p} as="div" className={`para ${i === 0 ? "initial" : ""}`} />)}</div>;
function StudyBits({ src, d, href }: { src: string; d: Partial<PlanDay>; href: string }) {
  return (
    <div className="my-7 border-l-[3px] border-moss pl-4 sm:pl-6">
      {([["context", "Where this comes from"], ["says", "What it says"], ["debated", "What is debated"]] as const).map(([k, name]) => d[k] && <div key={k} className="mb-4"><h3>{name}</h3><Prose src={src} k={k} text={d[k]!} /></div>)}
      <p className="label"><Link href={href}>Study it yourself: observe, interpret, apply</Link></p>
    </div>
  );
}
function Closing({ garden, plan, day, last, onStay, others }: { garden: boolean; plan: AnyPlan; day: number; last: boolean; onStay: () => void; others: number }) {
  return (
    <div>
      {garden && <Garden resting className="mb-6 h-56 sm:h-72" />}
      <h1>{last ? "That is the whole plan" : "That’s enough"}</h1>
      <p className="reading mt-4">{last ? "You have come to the end of it. The best thing to do with that is to tell somebody, preferably over food. You can come back and walk it again whenever you like." : "The snail has stopped, and so can you. What you read is not in here any more; it is wherever you go next. Close the app and go and do the small thing."}</p>
      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
        {garden ? <button type="button" className="link" onClick={onStay}>Look at this day again</button> : <Link href={`/plan?id=${plan.id}&day=${day + 1}`} className="link">Look at today again</Link>}
        {!last && <Link href={`/plan?id=${plan.id}&day=${day + 2}`} className="link">Read ahead to day {day + 2}</Link>}
        {others > 0 && <Link href="/plans" className="link">My other plans</Link>}
        {last && <Link href="/plans" className="link">Find another plan</Link>}
        <Link href="/help" className="link">Find people to do this with</Link>
      </div>
    </div>
  );
}
