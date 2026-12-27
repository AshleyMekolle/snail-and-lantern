"use client";
import { useMemo } from "react";
import { plans } from "@/data/plans";
import { get, now, put, useAll, type CustomPlan, type Progress } from "./db";

export type AnyPlan = { id: string; title: string; blurb: string; before: string; custom: boolean; days: { title: string; passage: string }[] };
const fromCustom = (c: CustomPlan): AnyPlan => ({ id: c.id, title: c.title, blurb: c.note, before: "", custom: true, days: c.days });
const written = new Map<string, AnyPlan>(plans.map((p) => [p.id, { ...p, custom: false }]));
export const planTitle = (id: string) => written.get(id)?.title ?? get("customPlans", id)?.title ?? "A plan";
export function usePlan(id: string | null): AnyPlan | undefined {
  const mine = useAll("customPlans");
  return useMemo(() => {
    if (!id) return undefined;
    const c = mine.find((x) => x.id === id);
    return written.get(id) ?? (c && fromCustom(c));
  }, [id, mine]);
}
export const groups: { id: string; title: string; line: string }[] = [
  { id: "figuring", title: "Figuring out life", line: "For when you don’t know what to do next, or what any of it is for." },
  { id: "navigating", title: "Navigating life", line: "For the people in it, which is most of the difficulty." },
  { id: "lessons", title: "Life lessons", line: "Learned slowly, by people in the Bible who mostly learned them the hard way." },
  { id: "knowing", title: "Knowing God", line: "For beginning, or beginning again." },
];
export const facing: { id: string; line: string }[] = [
  { id: "begin", line: "I don’t know where to start" }, { id: "stuck", line: "I feel stuck" }, { id: "decision", line: "I have a big decision" }, { id: "rejected", line: "I got rejected" }, { id: "far", line: "God feels far away" },
  { id: "doubt", line: "I’m not sure I believe it" }, { id: "anxious", line: "I’m anxious" }, { id: "grief", line: "I’ve lost something or someone" }, { id: "work", line: "Work is eating me" }, { id: "purpose", line: "I want it to mean something" },
  { id: "enough", line: "Money and wanting" }, { id: "lonely", line: "I’m lonely" }, { id: "love", line: "I’m single, dating or wondering" }, { id: "family", line: "My family is difficult" }, { id: "anger", line: "I’m angry" }, { id: "guilt", line: "I did something wrong" }, { id: "compare", line: "Everyone else seems ahead" },
];
/** A plan remembers a place. It does not remember dates, so there is nothing to fall behind. */
export const beginPlan = (id: string) => put("progress", { id, status: "active", at: 0, done: [], skipped: [], started: now(), touched: now() });
export function change(id: string, p: Partial<Progress>) { const cur = get("progress", id); if (cur) void put("progress", { ...cur, ...p, touched: now() }); }
export function finishDay(id: string, day: number, total: number, how: "done" | "skipped") {
  const cur = get("progress", id) ?? { id, status: "active" as const, at: day, done: [], skipped: [], started: now(), touched: now() };
  const done = how === "done" ? [...new Set([...cur.done, day])] : cur.done, skipped = how === "skipped" ? [...new Set([...cur.skipped, day])] : cur.skipped.filter((d) => d !== day);
  const at = Math.min(day + 1, total - 1);
  return put("progress", { ...cur, done, skipped, at, status: day + 1 >= total ? "finished" : "active", touched: now() });
}
export const useActive = () => { const list = useAll("progress"); return useMemo(() => list.filter((p) => p.status === "active").sort((a, b) => b.touched - a.touched), [list]); };
