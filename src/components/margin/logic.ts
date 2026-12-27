import type { Annotation, ColourId, Part } from "@/lib/db";
import { bookById, parseRef } from "@/lib/refs";
import { essays } from "@/data/essays";
import { plans } from "@/data/plans";

export const COLOURS: ColourId[] = ["gold", "sky", "leaf", "rose", "plum"];

/** Turns the current selection into parts: which text, which block, from where to where, and the words themselves. */
export function partsFromRange(range: Range): Part[] {
  const root = range.commonAncestorContainer instanceof Element ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
  if (!root) return [];
  const own = root.closest("[data-k]");
  const spans = own ? [own] : [...root.querySelectorAll("[data-k]")];
  const out: Part[] = [];
  for (const el of spans) {
    if (!range.intersectsNode(el)) continue;
    const text = el.textContent ?? "";
    const measure = (node: Node, offset: number) => { const r = document.createRange(); r.selectNodeContents(el); r.setEnd(node, offset); return r.toString().length; };
    const s = el.contains(range.startContainer) ? measure(range.startContainer, range.startOffset) : 0;
    const e = el.contains(range.endContainer) ? measure(range.endContainer, range.endOffset) : text.length;
    if (e <= s) continue;
    const [src, k] = el.getAttribute("data-k")!.split("|");
    const base = Number(el.getAttribute("data-o"));
    const last = out[out.length - 1];
    if (last && last.src === src && last.k === k && last.e === base + s) { last.e = base + e; last.q += text.slice(s, e); }
    else out.push({ src, k, s: base + s, e: base + e, q: text.slice(s, e) });
  }
  return trimParts(out);
}
export function trimParts(parts: Part[]) {
  const p = parts.filter((x) => x.q.trim());
  if (!p.length) return p;
  const first = p[0], lead = first.q.length - first.q.trimStart().length;
  p[0] = { ...first, s: first.s + lead, q: first.q.trimStart() };
  const last = p[p.length - 1], tail = last.q.length - last.q.trimEnd().length;
  p[p.length - 1] = { ...last, e: last.e - tail, q: last.q.trimEnd() };
  return p;
}
export const quoteOf = (parts: Part[]) => parts.map((p) => p.q.trim()).join(" ").replace(/\s+/g, " ");

/** Where a set of parts lives: a readable label and a link that opens the same place. */
export function placeOf(parts: Part[]): { label: string; href: string } {
  const [kind, rest] = parts[0].src.split(/:([^]*)/);
  if (kind === "bible") {
    const [book, c] = rest.split(".");
    const last = parts[parts.length - 1], c2 = last.src.split(".")[1];
    const v1 = Math.max(1, +parts[0].k), v2 = Math.max(1, +last.k);
    const name = book === "PSA" ? "Psalm" : bookById.get(book)!.name;
    const label = c2 !== c ? `${name} ${c}:${v1}-${c2}:${v2}` : `${name} ${c}:${v1}${v2 > v1 ? `-${v2}` : ""}`;
    return { label, href: `/bible?b=${book}&c=${c}&v=${v1}${c2 === c && v2 > v1 ? `-${v2}` : ""}` };
  }
  if (kind === "essay") return { label: essays.find((e) => e.id === rest)?.title ?? "Essay", href: `/essay?id=${rest}` };
  const [plan, day] = rest.split(":");
  const title = plans.find((p) => p.id === plan)?.title ?? "My plan";
  return kind === "study" ? { label: `Study notes: ${title}, day ${day}`, href: `/study?p=${plan}&d=${day}` } : { label: `${title}, day ${day}`, href: `/plan?id=${plan}&day=${day}` };
}
/** Group used by the filter in My Margins. */
export function groupOf(a: Annotation) {
  const [kind, rest] = a.parts[0].src.split(/:([^]*)/);
  if (kind === "bible") return bookById.get(rest.split(".")[0])?.name ?? "Bible";
  return kind === "essay" ? "The Big Questions" : kind === "study" ? "Study notes" : "Plans";
}
export const wholeVerse = (label: string) => parseRef(label) !== null;

/** Finds where a part sits in the text as it is now. If the words have moved a little, follow the words. */
export function anchor(part: Part, text: string): [number, number] | null {
  if (text.slice(part.s, part.e) === part.q) return [part.s, part.e];
  let best = -1;
  for (let i = text.indexOf(part.q); i >= 0; i = text.indexOf(part.q, i + 1)) if (best < 0 || Math.abs(i - part.s) < Math.abs(best - part.s)) best = i;
  return best < 0 ? null : [best, best + part.q.length];
}
