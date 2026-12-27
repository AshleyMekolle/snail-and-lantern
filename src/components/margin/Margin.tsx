"use client";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { get, newId, now, put, remove, useOne, useSettings, type Annotation, type ColourId, type Part } from "@/lib/db";
import { COLOURS, partsFromRange, placeOf, quoteOf, trimParts } from "./logic";
import { useToast } from "../Toast";
import { NoteIcon, CopyIcon, QuillIcon, CloseIcon } from "../art/icons";

type Pending = { parts: Part[]; top: number; left: number; keyboard: boolean; from?: HTMLElement };
type Ctx = {
  openId: string | null;
  openNote: (id: string, near?: HTMLElement, focus?: boolean) => void;
  /** Selects everything inside one element, for people using a keyboard or who would rather tap than drag. */
  pickElement: (el: Element, from: HTMLElement) => void;
  pickParts: (parts: Part[], from: HTMLElement) => void;
  pending: Part[] | null;
};
const MarginContext = createContext<Ctx>({ openId: null, openNote: () => {}, pickElement: () => {}, pickParts: () => {}, pending: null });
export const useMargin = () => useContext(MarginContext);
const wide = () => window.matchMedia("(min-width: 64rem)").matches;

export function MarginProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const [open, setOpen] = useState<{ id: string; top: number; focus: boolean } | null>(null);
  const back = useRef<HTMLElement | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    let timer = 0; let down = false;
    const read = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) { setPending((p) => (p?.keyboard ? p : null)); return; }
      const range = sel.getRangeAt(0);
      const parts = partsFromRange(range);
      if (!parts.length) { setPending(null); return; }
      const box = range.getBoundingClientRect();
      setPending({ parts, top: box.top + window.scrollY, left: box.left + box.width / 2 + window.scrollX, keyboard: false });
    };
    const later = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(read, ms); };
    const onChange = () => { if (!down) later(260); };
    const onDown = (e: PointerEvent) => {
      if (bar.current?.contains(e.target as Node)) return;
      down = e.pointerType === "mouse"; setPending((p) => (p?.keyboard ? null : p));
    };
    const onUp = (e: PointerEvent) => { down = false; if (!bar.current?.contains(e.target as Node)) later(30); };
    document.addEventListener("selectionchange", onChange);
    document.addEventListener("pointerdown", onDown); document.addEventListener("pointerup", onUp);
    return () => { clearTimeout(timer); document.removeEventListener("selectionchange", onChange); document.removeEventListener("pointerdown", onDown); document.removeEventListener("pointerup", onUp); };
  }, []);

  const openNote = useCallback((id: string, near?: HTMLElement, focus = false) => {
    if (near) back.current = near;
    const top = near ? near.getBoundingClientRect().top + window.scrollY : window.scrollY + 120;
    setPending(null); setOpen({ id, top, focus });
  }, []);
  const pickParts = useCallback((parts: Part[], from: HTMLElement) => {
    const box = from.getBoundingClientRect();
    back.current = from; window.getSelection()?.removeAllRanges();
    setPending({ parts: trimParts(parts), top: box.top + window.scrollY, left: box.left + 140 + window.scrollX, keyboard: true, from });
  }, []);
  const pickElement = useCallback((el: Element, from: HTMLElement) => { const r = document.createRange(); r.selectNodeContents(el); pickParts(partsFromRange(r), from); }, [pickParts]);

  const finish = () => { window.getSelection()?.removeAllRanges(); setPending(null); };
  const mark = (colour: ColourId, note = false) => {
    if (!pending) return;
    const { parts, top } = pending;
    const a: Annotation = { id: newId(), colour, note: "", tags: [], parts, ...placeOf(parts), created: now(), updated: now() };
    void put("annotations", a);
    if (note) setOpen({ id: a.id, top, focus: true }); else toast("Marked.", { label: "Undo", run: () => void remove("annotations", a.id) });
    finish(); back.current?.focus?.({ preventScroll: true });
  };
  const copy = async () => {
    if (!pending) return;
    const { label } = placeOf(pending.parts);
    try { await navigator.clipboard.writeText(`“${quoteOf(pending.parts)}” (${label}${pending.parts[0].src.startsWith("bible") ? ", World English Bible" : ""})`); toast("Copied, with where it came from."); }
    catch { toast("This browser would not let me copy. Try its own Copy menu."); }
    finish();
  };
  const journal = () => { if (!pending) return; const id = saveQuote(pending.parts); finish(); toast("Saved to your journal.", { label: "Open it", run: () => router.push(`/journal?e=${id}`) }); };

  const value = useMemo(() => ({ openId: open?.id ?? null, openNote, pickElement, pickParts, pending: pending?.keyboard ? pending.parts : null }), [open, openNote, pickElement, pickParts, pending]);
  return (
    <MarginContext value={value}>
      {children}
      {pending && <Toolbar ref={bar} pending={pending} onMark={mark} onCopy={copy} onJournal={journal} onClose={() => { finish(); back.current?.focus?.(); }} />}
      {open && <NotePanel key={open.id} id={open.id} top={open.top} focus={open.focus} onClose={() => { setOpen(null); back.current?.focus?.({ preventScroll: true }); }} />}
    </MarginContext>
  );
}
export function saveQuote(parts: Part[], note = "") {
  const place = placeOf(parts), id = newId();
  void put("journal", { id, title: "", text: note, quote: quoteOf(parts), link: place, created: now(), updated: now() });
  return id;
}

function Toolbar({ ref, pending, onMark, onCopy, onJournal, onClose }: { ref: React.RefObject<HTMLDivElement | null>; pending: Pending; onMark: (c: ColourId, note?: boolean) => void; onCopy: () => void; onJournal: () => void; onClose: () => void }) {
  const { colours } = useSettings();
  const [style, setStyle] = useState<React.CSSProperties>({});
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    if (wide()) {
      const w = el.offsetWidth, h = el.offsetHeight;
      const above = pending.top - h - 12;
      setStyle({ left: Math.max(12, Math.min(pending.left - w / 2, document.documentElement.clientWidth - w - 12)), top: above < window.scrollY + 8 ? pending.top + 44 : above });
    } else setStyle({});
    if (pending.keyboard) el.querySelector("button")?.focus({ preventScroll: true });
  }, [pending, ref]);
  return (
    <div ref={ref} role="toolbar" aria-label="Mark these words" className="toolbar slip" style={style} onPointerDown={(e) => e.preventDefault()} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {COLOURS.map((c) => <button key={c} type="button" className="swatch" style={{ background: `var(--hl-${c})` }} aria-label={`Highlight as ${colours[c]}`} title={colours[c]} onClick={() => onMark(c)} />)}
        <span className="flex gap-1 lg:border-l lg:border-rule lg:pl-2">
          <Tool label="Note" onClick={() => onMark("gold", true)}><NoteIcon /></Tool>
          <Tool label="Copy" onClick={onCopy}><CopyIcon /></Tool>
          <Tool label="Journal" hint="Save to journal" onClick={onJournal}><QuillIcon /></Tool>
          <Tool label="Close" onClick={onClose}><CloseIcon /></Tool>
        </span>
      </div>
    </div>
  );
}
function Tool({ label, hint, onClick, children }: { label: string; hint?: string; onClick: () => void; children: ReactNode }) {
  return <button type="button" onClick={onClick} aria-label={hint ?? label} className="flex min-h-11 min-w-14 flex-col items-center justify-center rounded-sm px-1 text-sm leading-tight hover:bg-wash">{children}<span aria-hidden="true">{label}</span></button>;
}

function NotePanel({ id, top, focus, onClose }: { id: string; top: number; focus: boolean; onClose: () => void }) {
  const a = useOne("annotations", id);
  const { colours } = useSettings();
  const toast = useToast();
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState(a?.note ?? "");
  const [tags, setTags] = useState(a?.tags.join(", ") ?? "");
  const [saved, setSaved] = useState(true);
  const draft = useRef({ note, tags, dirty: false });
  const flush = useCallback(() => {
    const d = draft.current; if (!d.dirty) return;
    const cur = get("annotations", id); if (!cur) return;
    d.dirty = false;
    void put("annotations", { ...cur, note: d.note, tags: [...new Set(d.tags.split(",").map((t) => t.trim().replace(/^#/, "").toLowerCase()).filter(Boolean))], updated: now() }).then(() => setSaved(true));
  }, [id]);
  useEffect(() => { const t = setTimeout(flush, 350); return () => clearTimeout(t); }, [note, tags, flush]);
  useEffect(() => { window.addEventListener("pagehide", flush); return () => { window.removeEventListener("pagehide", flush); flush(); }; }, [flush]);
  useEffect(() => { if (focus) box.current?.querySelector("textarea")?.focus({ preventScroll: true }); else box.current?.focus({ preventScroll: true }); }, [focus]);
  if (!a) return null;
  const edit = (p: { note?: string; tags?: string }) => { draft.current = { ...draft.current, ...p, dirty: true }; setSaved(false); if (p.note !== undefined) setNote(p.note); if (p.tags !== undefined) setTags(p.tags); };
  const del = () => { flush(); const keep = get("annotations", id)!; void remove("annotations", id); onClose(); toast("Highlight removed.", { label: "Undo", run: () => void put("annotations", keep) }); };
  return (
    <div ref={box} role="dialog" aria-label={`Note on ${a.label}`} tabIndex={-1} className="notepanel slip" style={{ top: wide() ? Math.max(90, top - 16) : undefined }} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}>
      <div className="flex items-start justify-between gap-2">
        <p className="rubric pt-2">{a.label}</p>
        <button type="button" onClick={onClose} aria-label="Close note" className="grid h-11 w-11 shrink-0 place-items-center"><CloseIcon /></button>
      </div>
      <p className="mb-3 line-clamp-3 italic text-faded">{quoteOf(a.parts)}</p>
      <div role="radiogroup" aria-label="Colour" className="mb-1 flex justify-between">
        {COLOURS.map((c) => <button key={c} type="button" role="radio" aria-checked={a.colour === c} aria-label={colours[c]} title={colours[c]} className="swatch" style={{ background: `var(--hl-${c})` }} onClick={() => { flush(); void put("annotations", { ...get("annotations", id)!, colour: c, updated: now() }); }} />)}
      </div>
      <p className="label mb-3 text-faded">{colours[a.colour]}</p>
      <label className="label block">Your note
        <textarea rows={5} value={note} onChange={(e) => edit({ note: e.target.value })} onBlur={flush} className="mt-1" />
      </label>
      <label className="label mt-3 block">Tags, with commas between
        <input value={tags} onChange={(e) => edit({ tags: e.target.value })} onBlur={flush} className="mt-1" autoCapitalize="none" />
      </label>
      <p role="status" className="label mt-2 text-faded">{saved ? "Kept on this device." : "Saving"}</p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <button type="button" className="link" onClick={() => { flush(); const j = saveQuote(a.parts, draft.current.note); toast("Saved to your journal.", { label: "Open it", run: () => router.push(`/journal?e=${j}`) }); }}>Save to journal</button>
        <button type="button" className="link !text-berry" onClick={del}>Delete</button>
      </div>
    </div>
  );
}

/** Scrolls to a highlight named in the address (?a=...) once it is on the page, and opens its note. */
export function useReturnTo(id: string | null, ready: boolean) {
  const { openNote } = useMargin();
  const done = useRef<string | null>(null);
  useEffect(() => {
    if (!id || !ready || done.current === id) return;
    let tries = 0;
    const t = setInterval(() => {
      const el = document.querySelector<HTMLElement>(`[data-a~="${CSS.escape(id)}"]`);
      if (el) { clearInterval(t); done.current = id; el.scrollIntoView({ block: "center" }); openNote(id, el); } else if (++tries > 40) clearInterval(t);
    }, 80);
    return () => clearInterval(t);
  }, [id, ready, openNote]);
}
