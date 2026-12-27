"use client";
import Link from "next/link";
import { useState } from "react";
import { Garden, useNow } from "@/components/art/Garden";
import { Page, Waiting } from "@/components/Bits";
import { DayReader } from "@/components/DayReader";
import { AttachedList } from "@/components/listen/Player";
import { saveSettings, useSettings, useStatus } from "@/lib/db";
import { planTitle, useActive, usePlan } from "@/lib/plans";
import { hourOf, seasonLine, seasonOf } from "@/lib/season";

const hello = { dawn: "It’s early.", day: "Good day.", dusk: "The light is going.", night: "It’s late." };
export function Today() {
  const status = useStatus(), settings = useSettings(), active = useActive(), now = useNow();
  const current = active.find((p) => p.id === settings.current) ?? active[0];
  const [resting, setResting] = useState(false);
  const plan = usePlan(current?.id ?? null);
  return (
    <>
      <div className="bleed"><Garden resting={resting} className="h-56 sm:h-80 lg:h-[27rem]" /></div>
      <p className="column !pt-3 !pb-0 text-faded xl:px-8">{now ? <>{now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}. {hello[hourOf(now)]} {settings.calendar !== "none" && seasonLine[seasonOf(now, settings.calendar)]}</> : <span>&nbsp;</span>}</p>
      <Page>
        {status === "loading" ? <Waiting>Finding your place</Waiting> : !plan || !current ? <Beginning /> : (
          <>
            {active.length > 1 && <div className="mb-6"><p className="label text-faded">You’re walking {active.length} plans. Today can be any of them.</p><div className="mt-2 flex flex-wrap gap-2">{active.map((p) => <button key={p.id} type="button" className="chip" aria-pressed={p.id === current.id} onClick={() => void saveSettings({ current: p.id })}>{planTitle(p.id)}</button>)}</div></div>}
            <AttachedList slot="today" name="Today" />
            <DayReader key={`${plan.id}`} plan={plan} day={Math.min(current.at, plan.days.length - 1)} today onClosed={setResting} />
          </>
        )}
      </Page>
    </>
  );
}
function Beginning() {
  return (
    <div>
      <h1>You don’t have to know what you’re doing</h1>
      <div className="reading mt-5">
        <p>This is a place to read the Bible honestly, pray badly if necessary, and then go and do something about it. Nobody is counting. If you go away for a month, the page will be where you left it.</p>
      </div>
      <p className="mt-6"><Link href="/start" className="btn btn-main">Three questions, then somewhere to begin</Link></p>
      <ul className="toc mt-10">
        <li><Link href="/plans" className="row"><span className="name">I’d rather choose a plan myself</span></Link></li>
        <li><Link href="/bible" className="row"><span className="name">I’d just like to read</span></Link></li>
        <li><Link href="/wordless" className="row"><span className="name">I need to pray and I have no words</span></Link></li>
        <li><Link href="/help" className="row"><span className="name">It’s a bad night</span></Link></li>
      </ul>
    </div>
  );
}
