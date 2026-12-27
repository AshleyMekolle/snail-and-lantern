"use client";
import { useEffect, type ReactNode } from "react";
import { start, useSettings, useStatus } from "@/lib/db";
import { MarginProvider } from "./margin/Margin";
import { Nav } from "./Nav";
import { ToastProvider } from "./Toast";
import { Trouble } from "./Bits";
import { SoundDock } from "./listen/Ambient";

function Look() {
  const { theme, size } = useSettings();
  const status = useStatus();
  useEffect(() => {
    if (status !== "ready") return;
    try { localStorage.setItem("look", JSON.stringify({ theme, size })); } catch { /* private windows may refuse; the look still applies for now */ }
    const q = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => { document.documentElement.dataset.theme = theme === "dark" || (theme === "auto" && q.matches) ? "dark" : "light"; document.documentElement.dataset.size = String(size); };
    apply(); q.addEventListener("change", apply); return () => q.removeEventListener("change", apply);
  }, [theme, size, status]);
  return null;
}
export function Shell({ children }: { children: ReactNode }) {
  const status = useStatus();
  useEffect(() => {
    start();
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return (
    <ToastProvider>
      <MarginProvider>
        <a href="#main" className="skip">Skip to the page</a>
        <Look />
        <Nav />
        <div className="shell">
          {status === "failed" && <div className="column !pb-0"><Trouble>This browser is not letting me keep anything on the device. You can read, but notes and progress will be gone when you close the page. A private window is the usual reason.</Trouble></div>}
          {children}
        </div>
        <SoundDock />
      </MarginProvider>
    </ToastProvider>
  );
}
