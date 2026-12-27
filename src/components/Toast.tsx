"use client";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

type Action = { label: string; run: () => void };
const ToastContext = createContext<(text: string, action?: Action) => void>(() => {});
export const useToast = () => useContext(ToastContext);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [t, setT] = useState<{ text: string; action?: Action } | null>(null);
  const timer = useRef(0);
  const show = useCallback((text: string, action?: Action) => { clearTimeout(timer.current); setT({ text, action }); timer.current = window.setTimeout(() => setT(null), action ? 9000 : 5000); }, []);
  return (
    <ToastContext value={show}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-70 flex justify-center px-4 lg:bottom-8">
        {t && <div className="label pointer-events-auto flex items-center gap-4 rounded-[3px_14px_4px_12px] bg-ink px-4 py-2 text-page"><span>{t.text}</span>{t.action && <button type="button" className="min-h-11 font-bold underline underline-offset-4" onClick={() => { t.action!.run(); setT(null); }}>{t.action.label}</button>}</div>}
      </div>
    </ToastContext>
  );
}
