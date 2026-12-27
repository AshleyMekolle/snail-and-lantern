"use client";
import { useSyncExternalStore } from "react";
import { CloseIcon } from "../art/icons";

/** Rain and a night garden, made here out of noise and sine waves. Nothing is downloaded. */
export type AmbientId = "rain" | "night";
export const ambientNames: Record<AmbientId, string> = { rain: "Rain on leaves", night: "Night garden" };
type State = { playing: AmbientId | null; volume: number; until: number | null };
let state: State = { playing: null, volume: 0.5, until: null };
const listeners = new Set<() => void>();
const set = (p: Partial<State>) => { state = { ...state, ...p }; listeners.forEach((l) => l()); };
let ctx: AudioContext | null = null, master: GainNode | null = null, stopSound: (() => void) | null = null, sleep = 0, fade = 0;

function noise(c: AudioContext, seconds: number, brown: boolean) {
  const b = c.createBuffer(2, c.sampleRate * seconds, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = brown ? last * 3.2 : w * 0.5; } 
    const n = Math.floor(c.sampleRate * 0.05); for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[d.length - n + i] * (1 - k); } }
  const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = seconds - 0.05; return s;
}
function build(id: AmbientId, c: AudioContext, out: GainNode) {
  const made: AudioScheduledSourceNode[] = []; let timer = 0; let alive = true;
  const layer = (brown: boolean, type: BiquadFilterType, freq: number, gain: number) => { const s = noise(c, 7, brown), f = c.createBiquadFilter(), g = c.createGain(); f.type = type; f.frequency.value = freq; g.gain.value = gain; s.connect(f).connect(g).connect(out); s.start(); made.push(s); return g; };
  const at = (fn: () => void, min: number, max: number) => { const go = () => { if (!alive) return; fn(); timer = window.setTimeout(go, min + Math.random() * (max - min)); }; timer = window.setTimeout(go, min); };
  const tone = (freq: number, when: number, len: number, vol: number, pan: number, bend = 1) => { const o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(); p.pan.value = pan; o.frequency.setValueAtTime(freq, when); o.frequency.exponentialRampToValueAtTime(freq * bend, when + len); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + len * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, when + len); o.connect(g).connect(p).connect(out); o.start(when); o.stop(when + len + 0.02); };
  if (id === "rain") {
    layer(false, "highpass", 1900, 0.11); layer(true, "lowpass", 620, 0.5);
    at(() => tone(900 + Math.random() * 1500, c.currentTime, 0.05, 0.05, Math.random() * 1.6 - 0.8, 0.5), 60, 420);
  } else {
    const wind = layer(true, "lowpass", 340, 0.45); const lfo = c.createOscillator(), amount = c.createGain(); lfo.frequency.value = 0.07; amount.gain.value = 0.16; lfo.connect(amount).connect(wind.gain); lfo.start(); made.push(lfo);
    at(() => { const p = Math.random() * 1.6 - 0.8, f = 4000 + Math.random() * 500, n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tone(f, c.currentTime + i * 0.055, 0.04, 0.022, p); }, 700, 2100);
    let owl = 0; at(() => { if (++owl % 4) return; const t = c.currentTime + 0.1; tone(390, t, 0.35, 0.05, 0.6, 0.93); tone(385, t + 0.75, 0.22, 0.04, 0.6, 0.96); tone(390, t + 1.05, 0.7, 0.05, 0.6, 0.9); }, 9000, 16000);
  }
  return () => { alive = false; clearTimeout(timer); for (const m of made) { try { m.stop(); } catch { /* it had already stopped */ } } };
}
export async function playAmbient(id: AmbientId) {
  clearTimeout(fade); stopSound?.(); stopSound = null;
  ctx ??= new AudioContext(); master ??= ctx.createGain(); master.connect(ctx.destination);
  await ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.linearRampToValueAtTime(state.volume, ctx.currentTime + 1.5);
  stopSound = build(id, ctx, master); set({ playing: id });
}
export function stopAmbient(seconds = 0.6) {
  clearTimeout(sleep); if (!ctx || !master) return;
  master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  clearTimeout(fade); fade = window.setTimeout(() => { stopSound?.(); stopSound = null; void ctx?.suspend(); set({ playing: null, until: null }); }, seconds * 1000 + 60);
}
export function setVolume(v: number) { set({ volume: v }); if (ctx && master && state.playing) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(v, ctx.currentTime, 0.08); } }
/** Fades out over the last twenty seconds, whatever is playing, including your own files. */
export function setSleep(minutes: number | null) {
  clearTimeout(sleep); set({ until: minutes ? Date.now() + minutes * 60000 : null });
  if (minutes) sleep = window.setTimeout(() => { stopAmbient(20); window.dispatchEvent(new Event("sleep-timer")); set({ until: null }); }, minutes * 60000);
}
export const useAmbient = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => state);

export function AmbientControls() {
  const s = useAmbient();
  return (
    <div className="label">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(ambientNames) as AmbientId[]).map((id) => <button key={id} type="button" className="btn" aria-pressed={s.playing === id} onClick={() => (s.playing === id ? stopAmbient() : void playAmbient(id))}>{s.playing === id ? `Stop ${ambientNames[id].toLowerCase()}` : ambientNames[id]}</button>)}
      </div>
      <label className="mt-4 block max-w-sm">Volume<input type="range" min="0" max="1" step="0.02" value={s.volume} onChange={(e) => setVolume(+e.target.value)} className="mt-1 h-11 w-full" /></label>
      <fieldset className="mt-2"><legend>Fade out after</legend>
        <div className="mt-1 flex flex-wrap gap-2">{[0, 10, 20, 45].map((m) => <button key={m} type="button" className="chip" aria-pressed={m === 0 ? !s.until : false} onClick={() => setSleep(m || null)}>{m ? `${m} minutes` : "Don’t"}</button>)}</div>
        <p role="status" className="mt-2 text-faded">{s.until ? `It will fade at about ${new Date(s.until).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.` : ""}</p>
      </fieldset>
    </div>
  );
}
/** A small stop button that follows you round the app while something is playing. */
export function SoundDock() {
  const s = useAmbient();
  if (!s.playing) return null;
  return <button type="button" onClick={() => stopAmbient()} className="btn fixed right-3 bottom-28 z-30 !bg-leafpaper lg:right-6 lg:bottom-6"><CloseIcon /> Stop {ambientNames[s.playing].toLowerCase()}</button>;
}
