"use client";
import { useEffect, useRef, useState } from "react";
/** A text box that keeps itself. It saves shortly after you stop typing, and again if you leave. */
export function Autosave({ value, onSave, label, hideLabel, rows = 5, placeholder }: { value: string; onSave: (v: string) => void; label: string; hideLabel?: boolean; rows?: number; placeholder?: string }) {
  const [text, setText] = useState(value);
  const [state, setState] = useState<"" | "Saving" | "Kept on this device.">("");
  const live = useRef({ text: value, dirty: false, save: onSave });
  useEffect(() => { live.current.save = onSave; });
  useEffect(() => {
    if (!live.current.dirty) return;
    const t = setTimeout(() => { live.current.dirty = false; live.current.save(text); setState("Kept on this device."); }, 400);
    return () => clearTimeout(t);
  }, [text]);
  useEffect(() => { const l = live.current; const flush = () => { if (l.dirty) { l.dirty = false; l.save(l.text); } }; window.addEventListener("pagehide", flush); return () => { window.removeEventListener("pagehide", flush); flush(); }; }, []);
  return (
    <div>
      <label className="label block"><span className={hideLabel ? "sr-only" : "mb-1 block"}>{label}</span>
        <textarea rows={rows} value={text} placeholder={placeholder} onChange={(e) => { live.current.text = e.target.value; live.current.dirty = true; setText(e.target.value); setState("Saving"); }} />
      </label>
      <p role="status" className="label min-h-6 text-faded">{state}</p>
    </div>
  );
}
