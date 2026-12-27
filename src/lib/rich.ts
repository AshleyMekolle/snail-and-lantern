import { formatRef, parseRef, refHref, refPattern } from "./refs.ts";

/** One run of prose. The joined `text` of all runs is the plain text that highlights are measured against. */
export type Run = { text: string; href?: string; em?: boolean; title?: string };

/** Markup used in content: *italic*, [[Mark 4:38|exact words]], and plain references, which become links. */
export function parseRich(src: string): Run[] {
  const out: Run[] = [];
  const plain = (s: string, em?: boolean) => {
    let at = 0;
    for (const m of s.matchAll(refPattern())) {
      const r = parseRef(m[0]);
      if (!r) continue;
      if (m.index > at) out.push({ text: s.slice(at, m.index), em });
      out.push({ text: m[0], href: refHref(r), em });
      at = m.index + m[0].length;
    }
    if (at < s.length) out.push({ text: s.slice(at), em });
  };
  for (const part of src.split(/(\[\[[^\]]+\]\]|\*[^*]+\*)/)) {
    if (!part) continue;
    if (part.startsWith("[[")) {
      const [ref, words] = part.slice(2, -2).split("|");
      const r = parseRef(ref)!;
      out.push({ text: `“${words}”`, href: refHref(r), title: formatRef(r) });
    } else if (part[0] === "*" && part.length > 2) plain(part.slice(1, -1), true);
    else plain(part);
  }
  return out;
}
export const plainText = (src: string) => parseRich(src).map((r) => r.text).join("");
