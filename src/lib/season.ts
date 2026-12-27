/** Time of day and church season. They change the garden's colours and plants. They are never tied to what anyone has or hasn't done. */
export type Hour = "dawn" | "day" | "dusk" | "night";
export type Season = "advent" | "christmas" | "lent" | "easter" | "pentecost" | "ordinary";
export const hourOf = (d: Date): Hour => { const h = d.getHours(); return h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 21 ? "dusk" : "night"; };
const DAY = 86400000;
const utc = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d);
export function easterWest(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return utc(y, Math.floor(n / 31), (n % 31) + 1);
}
/** Orthodox Easter: the Julian computation, moved to the ordinary calendar (13 days, right for 1900 to 2099). */
export function easterEast(y: number) {
  const d = (19 * (y % 19) + 15) % 30, e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7, n = d + e + 114;
  return utc(y, Math.floor(n / 31), (n % 31) + 1) + 13 * DAY;
}
export function seasonOf(date: Date, calendar: "west" | "east" | "none"): Season {
  if (calendar === "none") return "ordinary";
  const y = date.getFullYear(), t = utc(y, date.getMonth() + 1, date.getDate());
  const east = calendar === "east", easter = (east ? easterEast : easterWest)(y);
  const christmas = utc(y, 12, 25), dow = new Date(christmas).getUTCDay();
  const advent = east ? utc(y, 11, 15) : christmas - (21 + (dow || 7)) * DAY;
  if (t >= christmas || t <= utc(y, 1, east ? 5 : 6)) return "christmas";
  if (t >= advent) return "advent";
  if (t >= easter - (east ? 48 : 46) * DAY && t < easter) return "lent";
  if (t >= easter && t < easter + 49 * DAY) return "easter";
  if (t >= easter + 49 * DAY && t < easter + (east ? 56 : 50) * DAY) return "pentecost";
  return "ordinary";
}
export const seasonLine: Record<Season, string> = {
  advent: "It is Advent. Bare branches, and one candle in the window.", christmas: "It is Christmas. Holly on the wall, and a light left on.",
  lent: "It is Lent. The garden has been cut back, and there are violets under the hedge.", easter: "It is Easter. Everything is out at once.",
  pentecost: "It is Pentecost. There is a wind in the poppies.", ordinary: "It is ordinary time, when most things grow.",
};
