"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { Snail } from "./art/ink";

export function Trouble({ children, retry }: { children: ReactNode; retry?: () => void }) {
  return <div role="alert" className="label my-4 border-l-[3px] border-berry pl-4"><p>{children}</p>{retry && <button type="button" className="link" onClick={retry}>Try again</button>}</div>;
}
export const Waiting = ({ children = "One moment" }: { children?: ReactNode }) => <p className="label py-10 text-faded" role="status">{children}</p>;
export function Page({ children, wide }: { children: ReactNode; wide?: boolean }) { return <main id="main" className={`column ${wide ? "column-wide" : "ruled"}`}>{!wide && <div className="wayside" aria-hidden="true"><svg viewBox="-6 -34 150 124"><Snail x={0} y={0} /></svg></div>}{children}</main>; }
export function Head({ title, children, art, over }: { title: string; children?: ReactNode; art?: ReactNode; over?: ReactNode }) {
  return <header className="mb-8">{art && <div className="head-art">{art}</div>}{over && <p className="rubric mb-1">{over}</p>}<h1>{title}</h1>{children && <div className="mt-3 text-[1.08rem] text-faded">{children}</div>}</header>;
}
export const RuleVine = () => <div className="rule-vine" aria-hidden="true" />;
export function Row({ href, name, end, children }: { href: string; name: string; end?: ReactNode; children?: ReactNode }) {
  return <li><Link href={href} className="row"><span className="name">{name}</span><span className="dots" aria-hidden="true" /><span className="end">{end}</span></Link>{children}</li>;
}
export const day = (t: number) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
