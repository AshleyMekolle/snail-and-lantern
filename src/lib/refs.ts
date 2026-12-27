import { books, type Book } from "../data/books.ts";

export type Ref = { book: string; c1: number; v1: number; c2: number; v2: number };

export const bookById = new Map<string, Book>(books.map((b) => [b.id, b]));
const aliases: Record<string, string> = { Psalm: "PSA", "Song of Songs": "SNG", Ecclesiasticus: "SIR", Wisdom: "WIS" };
const byName = new Map<string, string>([
  ...books.map((b) => [b.name.toLowerCase(), b.id] as const),
  ...Object.entries(aliases).map(([k, v]) => [k.toLowerCase(), v] as const),
]);
const names = [...books.map((b) => b.name), ...Object.keys(aliases)]
  .filter((n) => !n.includes("("))
  .sort((a, b) => b.length - a.length)
  .join("|");

/** Finds references such as "Mark 4:35-41", "Psalm 23" or "Mark 14:53-15:1" inside prose. */
export const refPattern = () => new RegExp(`\\b(${names}) (\\d+)(?::(\\d+)(?:[-–](\\d+)(?::(\\d+))?)?|[-–](\\d+))?(?![\\d:])`, "g");

export const lastVerse = (b: Book, c: number) => b.verses[c - b.first] ?? 0;

export function parseRef(input: string): Ref | null {
  const m = input.trim().replace(/\s+/g, " ").match(/^(.+?) (\d+)(?::(\d+)(?:[-–](\d+)(?::(\d+))?)?|[-–](\d+))?$/);
  if (!m) return null;
  const id = byName.get(m[1].toLowerCase()) ?? books.find((b) => b.id === m[1].toUpperCase())?.id
    ?? (m[1].length > 2 ? books.find((b) => b.name.toLowerCase().startsWith(m[1].toLowerCase()))?.id : undefined);
  if (!id) return null;
  const b = bookById.get(id)!;
  // One-chapter books: "Jude 5" means verse 5.
  if (b.verses.length === 1 && b.first === 1 && !m[3] && +m[2] > 1) {
    const v1 = +m[2], v2 = m[6] ? +m[6] : v1;
    return v2 >= v1 && v2 <= b.verses[0] ? { book: id, c1: 1, v1, c2: 1, v2 } : null;
  }
  const c1 = +m[2];
  let c2 = c1, v1 = 1, v2: number;
  if (m[3]) {
    v1 = +m[3];
    if (m[5]) { c2 = +m[4]; v2 = +m[5]; } else v2 = m[4] ? +m[4] : v1;
  } else { c2 = m[6] ? +m[6] : c1; v2 = lastVerse(b, c2); }
  if (!lastVerse(b, c1) || !lastVerse(b, c2) || c2 < c1) return null;
  if (v1 < 1 || v1 > lastVerse(b, c1) || v2 < 1 || v2 > lastVerse(b, c2) || (c1 === c2 && v2 < v1)) return null;
  return { book: id, c1, v1, c2, v2 };
}

export function formatRef(r: Ref): string {
  const b = bookById.get(r.book)!;
  const name = r.book === "PSA" && r.c1 === r.c2 ? "Psalm" : b.name;
  const whole = r.v1 === 1 && r.v2 === lastVerse(b, r.c2);
  if (whole) return r.c1 === r.c2 ? `${name} ${r.c1}` : `${name} ${r.c1}-${r.c2}`;
  if (r.c1 !== r.c2) return `${name} ${r.c1}:${r.v1}-${r.c2}:${r.v2}`;
  return `${name} ${r.c1}:${r.v1}${r.v2 !== r.v1 ? `-${r.v2}` : ""}`;
}

export const refHref = (r: Ref) => `/bible?b=${r.book}&c=${r.c1}&v=${r.v1}${r.c1 === r.c2 && r.v2 !== r.v1 ? `-${r.v2}` : ""}`;

/** Do two references share at least one verse? */
export function overlaps(a: Ref, b: Ref) {
  if (a.book !== b.book) return false;
  const k = (c: number, v: number) => c * 1000 + v;
  return k(a.c1, a.v1) <= k(b.c2, b.v2) && k(b.c1, b.v1) <= k(a.c2, a.v2);
}
