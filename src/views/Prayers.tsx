"use client";
import { useState } from "react";
import { Scene } from "@/components/art/emblems";
import { Autosave } from "@/components/Autosave";
import { day, Head, Page } from "@/components/Bits";
import { JournalTabs } from "@/components/JournalTabs";
import { useToast } from "@/components/Toast";
import { get, newId, now, put, remove, useAll, type Prayer } from "@/lib/db";

const names: Record<Prayer["status"], string> = { asking: "Still asking", answered: "Answered", resting: "Resting" };
export function Prayers() {
  const list = useAll("prayers"); const [text, setText] = useState(""), [open, setOpen] = useState<string | null>(null); const toast = useToast();
  const add = (e: React.FormEvent) => { e.preventDefault(); if (!text.trim()) return; void put("prayers", { id: newId(), text: text.trim(), status: "asking", answer: "", created: now() }); setText(""); };
  const set = (id: string, p: Partial<Prayer>) => { const cur = get("prayers", id); if (cur) void put("prayers", { ...cur, ...p }); };
  const del = (p: Prayer) => { void remove("prayers", p.id); toast("Removed.", { label: "Undo", run: () => void put("prayers", p) }); };
  return (
    <Page>
      <JournalTabs />
      <Head title="Prayers" art={<Scene id="prayers" />}>The people and things you’re asking about. An answer may be yes, or no, or something else; write down what happened, as it was.</Head>
      <form onSubmit={add} className="flex flex-wrap items-end gap-3"><label className="label min-w-56 flex-1">Who or what?<input value={text} onChange={(e) => setText(e.target.value)} className="mt-1" placeholder="Dad’s scan on the 9th" /></label><button className="btn btn-main">Add</button></form>
      {(["asking", "answered", "resting"] as const).map((s) => { const mine = list.filter((p) => p.status === s).toSorted((a, b) => (b.answeredAt ?? b.created) - (a.answeredAt ?? a.created)); return mine.length > 0 && (
        <section key={s} className="mt-9"><h2>{names[s]}</h2>{s === "resting" && <p className="text-faded">You aren’t carrying these at the moment. Someone is.</p>}
          <ul>{mine.map((p) => (
            <li key={p.id} className="border-b border-rule py-4">
              <p className="reading">{p.text}</p><p className="label text-faded">Since {day(p.created)}{p.answeredAt ? `. Answered ${day(p.answeredAt)}` : ""}</p>
              {(s === "answered" || open === p.id) && <div className="mt-2"><Autosave label="What happened?" value={p.answer} onSave={(answer) => set(p.id, { answer })} rows={2} /></div>}
              <div className="flex flex-wrap gap-x-5">
                {s !== "answered" && <button type="button" className="link" onClick={() => { set(p.id, { status: "answered", answeredAt: now() }); setOpen(p.id); }}>Something happened</button>}
                {s !== "asking" && <button type="button" className="link" onClick={() => set(p.id, { status: "asking", answeredAt: undefined })}>Ask again</button>}
                {s === "asking" && <button type="button" className="link" onClick={() => set(p.id, { status: "resting" })}>Let it rest</button>}
                <button type="button" className="link !text-berry" onClick={() => del(p)}>Remove</button>
              </div>
            </li>))}</ul>
        </section>); })}
    </Page>
  );
}
