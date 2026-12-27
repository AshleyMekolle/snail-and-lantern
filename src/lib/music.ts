import type { Track, TrackKind } from "./db";

export type Player = { kind: Exclude<TrackKind, "file" | "ambient">; what: string; src: string; open: string; height: number; allow: string; sandbox?: string };
export type Read = { ok: true; player: Player } | { ok: false; why: string };
const no = (why: string): Read => ({ ok: false, why });
// Taken from Apple's own "Copy Embed Code" (support.apple.com/guide/music-web/apdm0783785d/web) and the answer of music.apple.com/api/oembed.
const APPLE_ALLOW = "autoplay *; encrypted-media *; fullscreen *; clipboard-write";
const APPLE_SANDBOX = "allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation";

/** Reads a pasted link and says how to play it, or says plainly why not. It never guesses a title or an artist. */
export function readLink(input: string): Read {
  let u: URL;
  const text = input.trim();
  if (!text) return no("Paste a link first.");
  try { u = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`); } catch { return no("That doesn’t look like a whole link. In Apple Music, use Share and then Copy Link, and paste all of it."); }
  const host = u.hostname.toLowerCase().replace(/^www\./, ""), path = u.pathname.replace(/\/+$/, "");
  if (host === "music.apple.com" || host === "embed.music.apple.com" || host === "geo.music.apple.com") {
    if (/^(\/[a-z]{2})?\/library\b/i.test(path)) return no("That link is to your own private library, so nobody else can open it, and neither can a player. In Apple Music, open the album or song itself and copy its link. For a playlist of your own, turn on sharing first.");
    const m = path.match(/^(?:\/([a-z]{2}))?\/([a-z-]+)(?:\/[^/]+)?\/([^/]+)$/i);
    if (!m) return no("This is an Apple Music address, but not one for a song, album, playlist or station. Part of it may be missing.");
    const [, , type, id] = m, song = u.searchParams.get("i");
    const good: Record<string, RegExp> = { album: /^\d+$/, song: /^\d+$/, playlist: /^pl\.[\w.-]+$/i, station: /^ra\.[\w.-]+$/i };
    if (!good[type]) return no(`Apple Music links to ${type === "artist" ? "an artist’s page" : "that kind of page"} can’t be played here. Songs, albums, playlists and stations can.`);
    if (!good[type].test(id) || (song && !/^\d+$/.test(song))) return no("This Apple Music link looks cut short. Copy it again from Share, then Copy Link.");
    const one = type === "song" || !!song, tail = one && song ? `?i=${song}` : "";
    return { ok: true, player: { kind: "apple", what: one ? "Song" : type[0].toUpperCase() + type.slice(1), src: `https://embed.music.apple.com${path}${tail}`, open: `https://music.apple.com${path}${tail}`, height: one ? 175 : 450, allow: APPLE_ALLOW, sandbox: APPLE_SANDBOX } };
  }
  if (host === "podcasts.apple.com" || host === "embed.podcasts.apple.com") {
    if (!/^(\/[a-z]{2})?\/podcast(\/[^/]+)?\/id\d+$/i.test(path)) return no("This is an Apple Podcasts address, but not one for a show or an episode.");
    const ep = u.searchParams.get("i"); const tail = ep && /^\d+$/.test(ep) ? `?i=${ep}` : "";
    return { ok: true, player: { kind: "podcast", what: tail ? "Podcast episode" : "Podcast", src: `https://embed.podcasts.apple.com${path}${tail}`, open: `https://podcasts.apple.com${path}${tail}`, height: tail ? 175 : 450, allow: APPLE_ALLOW, sandbox: APPLE_SANDBOX } };
  }
  if (["youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be", "youtube-nocookie.com"].includes(host)) {
    const list = u.searchParams.get("list"), id = host === "youtu.be" ? path.slice(1) : u.searchParams.get("v") ?? path.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
    if (id && /^[\w-]{11}$/.test(id)) return { ok: true, player: { kind: "youtube", what: "Video", src: `https://www.youtube-nocookie.com/embed/${id}`, open: `https://www.youtube.com/watch?v=${id}`, height: 0, allow: "encrypted-media; picture-in-picture; fullscreen" } };
    if (list && /^[\w-]{10,}$/.test(list)) return { ok: true, player: { kind: "youtube", what: "Video playlist", src: `https://www.youtube-nocookie.com/embed/videoseries?list=${list}`, open: `https://www.youtube.com/playlist?list=${list}`, height: 0, allow: "encrypted-media; picture-in-picture; fullscreen" } };
    return no("This is a YouTube address, but not one for a video or a playlist.");
  }
  return no("I can’t play links from there. Apple Music, Apple Podcasts and YouTube work, and so do sound files of your own.");
}
export const openLabel: Record<Player["kind"], string> = { apple: "Open in Apple Music", podcast: "Open in Apple Podcasts", youtube: "Open in YouTube" };
export function trackName(t: Track) {
  if (t.title) return t.title;
  if (t.kind === "file" || t.kind === "ambient") return "Untitled sound";
  const r = readLink(t.url); return r.ok ? `${r.player.what} without a name yet` : "A link";
}
