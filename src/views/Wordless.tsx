"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { blob } from "@/components/art/ink";
import { Head, Page } from "@/components/Bits";
import { JournalTabs } from "@/components/JournalTabs";
import { Passage } from "@/components/Scripture";
import { prayers } from "@/data/wordless";

export function Wordless() {
  const q = useSearchParams(), p = prayers.find((x) => x.id === q.get("p")), n = Math.min(Math.max(1, Number(q.get("n") ?? 1)), p?.steps.length ?? 1);
  if (p) return <Walk key={p.id} p={p} n={n} />;
  return (
    <Page>
      <JournalTabs />
      <Head title="No words today">Some days there aren’t any. Borrow these.</Head>
      <ul className="toc">{prayers.map((x) => <li key={x.id} className="pb-3"><Link href={`/wordless?p=${x.id}`} className="row !pb-0"><span className="name">{x.title}</span><span className="dots" /><span className="end">about {x.minutes} minutes</span></Link><p className="text-faded">{x.line}</p></li>)}</ul>
      <p className="mt-8 border-l-[3px] border-berry pl-4">If it’s more than a bad day, and you’re thinking about not being here any more, please don’t only pray. <Link href="/help">Talk to a person now</Link>.</p>
    </Page>
  );
}
function Walk({ p, n }: { p: (typeof prayers)[number]; n: number }) {
  const s = p.steps[n - 1], last = n === p.steps.length, router = useRouter(), box = useRef<HTMLDivElement>(null), first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } box.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }, [n]);
  return (
    <Page>
      <p className="label"><Link href="/wordless">Leave</Link></p>
      <div className="flex min-h-[62dvh] flex-col justify-center py-6">
        <h1 className="rubric mb-4">{p.title}</h1>
        {s.breathe && <svg viewBox="0 0 120 120" className="mx-auto mb-7 h-36 w-36" aria-hidden="true"><g className="breathe"><path d={blob(60, 60, 50)} fill="var(--marigold)" opacity=".2" /><path d={blob(60, 60, 36, 2)} fill="var(--marigold)" opacity=".55" /><circle cx="60" cy="60" r="32" fill="none" stroke="var(--ink)" strokeWidth="1.500" /><path d="M46 52c3-2 6-2 8 0M66 52c3-2 6-2 8 0M53 70c5 3 10 3 14 0" fill="none" stroke="var(--ink)" strokeWidth="1.500" strokeLinecap="round" /></g></svg>}
        <div ref={box} tabIndex={-1} className="outline-none"><p className="text-[1.45rem] leading-relaxed">{s.say}</p>{s.at && <Passage at={s.at} />}</div>
        <div className="mt-9 flex items-center gap-5">
          {last ? <Link href="/" className="btn btn-main">Amen</Link> : <button type="button" className="btn btn-main" onClick={() => router.push(`/wordless?p=${p.id}&n=${n + 1}`)}>When you’re ready</button>}
          {n > 1 && <button type="button" className="link" onClick={() => router.push(`/wordless?p=${p.id}&n=${n - 1}`)}>Back a step</button>}
        </div>
      </div>
    </Page>
  );
}
