"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Emblem } from "@/components/art/emblems";
import { Page } from "@/components/Bits";
import { saveSettings, useOne } from "@/lib/db";
import { beginPlan, usePlan } from "@/lib/plans";

const times = [[5, "Five minutes, on a good day"], [15, "Fifteen or so"], [30, "Half an hour, if I guard it"]] as const;
const hard = [["begin", "I don’t know where to start"], ["pray", "I can’t pray, or it feels like talking to the wall"], ["doubt", "I’m not sure that I believe it"], ["stuck", "Life is stuck and I can’t see what to do"], ["people", "Somebody has made it hard"], ["tired", "I’m worn out"], ["guilt", "I’ve done something I can’t put down"], ["glib", "Easy answers make me want to leave"]] as const;
const where = [["new", "New to it"], ["back", "Coming back after a long time"], ["inside", "I’ve been here for years and it’s gone flat"], ["edge", "On the edge, looking in"]] as const;
type H = (typeof hard)[number][0]; type W = (typeof where)[number][0];
/** One suggestion, with the reason for it. Kept simple enough that anyone can see why they were given what they were given. */
function suggest(h: H, w: W): [string, string] {
  if (h === "pray") return ["learning-to-pray", "You said that praying is the hard part. This goes slowly, and starts by using other people’s words."];
  if (h === "doubt") return ["honest-doubt", "You said that you’re not sure. This doesn’t try to talk you out of it. It introduces you to people in the Bible who weren’t sure either."];
  if (h === "stuck") return ["supposed-to-do", "You said that life is stuck. This won’t tell you what to do with it, but it asks better questions than “what’s the plan?”"];
  if (h === "people") return ["difficult-people", "You said that somebody has made it hard. This is honest about forgiveness, and about when to keep your distance."];
  if (h === "tired") return ["work-rest", "You said that you’re worn out. Better to start with rest than with another thing to be good at."];
  if (h === "guilt") return ["got-it-wrong", "You said that there’s something you can’t put down. Everyone in this one got it wrong, and none of them was finished."];
  if (h === "glib") return ["wisdom-realists", "You said that easy answers put you off. Ecclesiastes and Job feel the same way."];
  return w === "edge" || w === "inside" ? ["who-is-jesus", w === "edge" ? "You’re looking in from the edge, so look at the person in the middle. It’s twenty-one short days in John." : "If it has gone flat, it may help to meet Jesus again as though you hadn’t. It’s twenty-one short days in John."] : ["starting-again", "You don’t know where to start, so start with Mark. It’s the shortest Gospel, and it doesn’t hang about."];
}
function Ask<T extends string | number>({ legend, options, value, onPick }: { legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="mb-9"><legend className="mb-3 font-title text-[1.55rem] leading-tight">{legend}</legend><div className="flex flex-col items-start gap-2">{options.map(([v, line]) => <label key={v} className="chip cursor-pointer"><input type="radio" name={legend} className="sr-only" checked={value === v} onChange={() => onPick(v)} />{line}</label>)}</div></fieldset>;
}
export function Start() {
  const [m, setM] = useState<5 | 15 | 30 | null>(null), [h, setH] = useState<H | null>(null), [w, setW] = useState<W | null>(null);
  const router = useRouter();
  const pick = m && h && w ? suggest(h, w) : null;
  const plan = usePlan(pick?.[0] ?? null), had = useOne("progress", pick?.[0] ?? "");
  return (
    <Page>
      <h1>Start here</h1>
      <p className="mb-9 mt-3 text-[1.08rem] text-faded">Three questions. There are no right answers, and nobody else will see them. They aren’t even saved.</p>
      <Ask legend="How much time do you really have?" options={times} value={m} onPick={setM} />
      <Ask legend="What feels hard at the moment?" options={hard} value={h} onPick={setH} />
      <Ask legend="Where are you with faith?" options={where} value={w} onPick={setW} />
      <div aria-live="polite">
        {pick && plan && (
          <section className="border-t-2 border-ink pt-6">
            <p className="rubric">Then I’d suggest</p>
            <div className="mt-2 flex items-start gap-5"><Emblem id={plan.id} className="h-24 w-24 shrink-0" /><div><h2>{plan.title}</h2><p className="mt-1">{pick[1]}</p><p className="label mt-1 text-faded">{plan.days.length} days, in any number of days.</p></div></div>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button type="button" className="btn btn-main" onClick={async () => { if (!had) await beginPlan(plan.id); await saveSettings({ minutes: m!, current: plan.id }); router.push("/"); }}>{had ? "Go on with it" : "Begin"}</button>
              <Link href="/plans" className="link">Show me the others</Link>
            </div>
            {w === "new" && <p className="mt-6">Since you’re new to it: this was never meant to be done alone, or on a phone. <Link href="/help">Here is how to look for a church</Link>, when you’re ready, and what to watch out for.</p>}
          </section>
        )}
      </div>
    </Page>
  );
}
