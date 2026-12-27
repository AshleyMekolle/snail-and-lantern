"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Emblem } from "@/components/art/emblems";
import { Page, Trouble, Waiting } from "@/components/Bits";
import { DayReader } from "@/components/DayReader";
import { AttachPicker } from "@/components/listen/Player";
import { useReturnTo } from "@/components/margin/Margin";
import { useToast } from "@/components/Toast";
import { get, put, remove, saveSettings, useOne, useStatus } from "@/lib/db";
import { beginPlan, change, usePlan, type AnyPlan } from "@/lib/plans";
import { formatRef, parseRef } from "@/lib/refs";

export function Plan() {
  const q = useSearchParams(), status = useStatus(), plan = usePlan(q.get("id"));
  const day = Number(q.get("day") ?? 0);
  useReturnTo(q.get("a"), status === "ready" && !!plan);
  if (status === "loading") return <Page><Waiting /></Page>;
  if (!plan) return <Page><Trouble>I can’t find that plan. It may have been one of your own, on another device.</Trouble><Link href="/plans">All the plans</Link></Page>;
  if (plan.days[day - 1]) return <Page><p className="label mb-3"><Link href={`/plan?id=${plan.id}`}>All the days</Link></p><DayReader key={`${plan.id}${day}`} plan={plan} day={day - 1} /></Page>;
  return <Overview plan={plan} />;
}
function Overview({ plan }: { plan: AnyPlan }) {
  const p = useOne("progress", plan.id), router = useRouter(), toast = useToast();
  const go = async () => { if (!p) await beginPlan(plan.id); else if (p.status !== "active") change(plan.id, { status: "active", at: p.status === "finished" ? 0 : p.at }); await saveSettings({ current: plan.id }); router.push("/"); };
  const putAway = () => { const keep = get("progress", plan.id)!; void remove("progress", plan.id); toast("Put away. What you wrote is still in your journal.", { label: "Undo", run: () => void put("progress", keep) }); };
  return (
    <Page>
      <header className="mb-7">
        <Emblem id={plan.id} className="h-32 w-32" />
        <h1 className="mt-3">{plan.title}</h1>
        {plan.blurb && <p className="mt-3 text-[1.08rem]">{plan.blurb}</p>}
        {plan.before && <div className="mt-5 border-l-[3px] border-berry pl-4"><p className="rubric">Before you begin</p><p className="mt-1">{plan.before}</p></div>}
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button type="button" className="btn btn-main" onClick={go}>{!p ? "Begin" : p.status === "finished" ? "Walk it again" : `Continue at day ${p.at + 1}`}</button>
          {p?.status === "active" && <button type="button" className="link" onClick={() => change(plan.id, { status: "paused" })}>Pause it</button>}
          {p && <button type="button" className="link" onClick={putAway}>Put it away</button>}
          {plan.custom && <Link className="link" href={`/plan-maker?id=${plan.id}`}>Change this plan</Link>}
        </div>
        {p?.status === "paused" && <p className="label mt-2 text-faded">Paused. It will wait as long as you like.</p>}
      </header>
      <h2>The days</h2>
      <p className="text-faded">Read them in any order. Repeat one, or leave one out.</p>
      <ol className="toc mt-3">
        {plan.days.map((d, i) => { const r = parseRef(d.passage); return (
          <li key={i}><Link href={`/plan?id=${plan.id}&day=${i + 1}`} className="row" aria-current={p && p.status !== "finished" && p.at === i ? "step" : undefined}><span className="label w-7 shrink-0 text-berry">{i + 1}</span><span className="name">{d.title || (r && formatRef(r))}{p && p.status !== "finished" && p.at === i && <span className="label ml-2 text-berry">you are here</span>}{p?.done.includes(i) && <span className="label ml-2 text-moss">read</span>}</span><span className="dots" /><span className="end">{r && formatRef(r)}</span></Link></li>); })}
      </ol>
      <section className="mt-10"><h2 className="mb-2 !text-[1.3rem]">Something to listen to with it</h2><AttachPicker slot={`plan:${plan.id}`} /></section>
    </Page>
  );
}
