"use client";
import { useRef, useState } from "react";
import { Scene } from "@/components/art/emblems";
import { Head, Page, RuleVine, Trouble } from "@/components/Bits";
import { useToast } from "@/components/Toast";
import { pack, restore, unpack, type Opened } from "@/lib/backup";
import { defaultSettings, saveSettings, useAll, useSettings, type Settings as S, type StoreName } from "@/lib/db";

const kinds: [StoreName, string, string][] = [["annotations", "highlight or note", "highlights and notes"], ["journal", "journal entry", "journal entries"], ["prayers", "prayer", "prayers"], ["progress", "plan begun", "plans begun"], ["customPlans", "plan of your own", "plans of your own"], ["worksheets", "study sheet", "study sheets"], ["shelf", "book", "books"], ["playlists", "playlist", "playlists"], ["audio", "sound file", "sound files"], ["bookmarks", "ribbon", "ribbons"]];
function Choice<T extends string | number>({ legend, value, options, onPick, help }: { legend: string; value: T; options: [T, string][]; onPick: (v: T) => void; help?: string }) {
  return <fieldset className="mb-7"><legend className="font-title text-xl">{legend}</legend>{help && <p className="text-faded">{help}</p>}<div className="mt-2 flex flex-wrap gap-2">{options.map(([v, l]) => <label key={v} className="chip cursor-pointer"><input type="radio" className="sr-only" name={legend} checked={value === v} onChange={() => onPick(v)} />{l}</label>)}</div></fieldset>;
}
export function Settings() {
  const s = { ...defaultSettings, ...useSettings() }, set = (p: Partial<S>) => void saveSettings(p);
  return (
    <Page>
      <Head title="Settings and backup" art={<Scene id="settings" />} />
      <Choice legend="Light" value={s.theme} onPick={(theme) => set({ theme })} options={[["auto", "Follow my device"], ["light", "Dusk garden"], ["dark", "Night garden"]]} />
      <Choice legend="Size of the words" value={s.size} onPick={(size) => set({ size })} options={[[0, "Small"], [1, "Usual"], [2, "Larger"], [3, "Large"], [4, "Largest"]]} />
      <p className="reading -mt-3 mb-7 border-l-[3px] border-rule pl-4">The path was wet, and the snail took its time.</p>
      <Choice legend="Church year" value={s.calendar} onPick={(calendar) => set({ calendar })} help="It changes what’s growing on the Today page, and nothing else." options={[["west", "Western"], ["east", "Eastern"], ["none", "Leave it out"]]} />
      <RuleVine /><Backup /><RuleVine />
      <h2>Keeping it on your phone or computer</h2>
      <div className="reading mt-2"><p>On an iPhone, open it in Safari, tap Share, and then Add to Home Screen. On Android or a computer, look in the browser’s menu for Install or Add to Home Screen. After the first visit it all works without the internet, except for the music and video players.</p></div>
      <h2 className="mt-8">Why it says Yahweh</h2>
      <div className="reading mt-2"><p>Where most English Bibles print “the LORD”, the Hebrew has God’s own name, and the World English Bible writes it out. Many Jews, and some Christians, don’t say it aloud, out of reverence. If you’d rather say “the Lord” when you read, that’s an old and honourable habit.</p></div>
    </Page>
  );
}
function Backup() {
  const audio = useAll("audio"), toast = useToast(), file = useRef<HTMLInputElement>(null);
  const [sounds, setSounds] = useState(true), [busy, setBusy] = useState(false), [bad, setBad] = useState(""), [got, setGot] = useState<Opened | null>(null), [sure, setSure] = useState(false);
  const mb = audio.reduce((n, a) => n + a.blob.size, 0) / 1e6;
  const save = async () => { setBusy(true); try { const url = URL.createObjectURL(await pack(sounds)), a = document.createElement("a"); a.href = url; a.download = `snail-and-lantern-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000); toast("Backup made. Look in your downloads."); } catch { setBad("The backup didn’t work. If you have large sound files, try it without them."); } setBusy(false); };
  const read = async (f?: File) => { if (!f) return; setBad(""); setGot(null); setSure(false); try { setGot(unpack(await f.text())); } catch (e) { setBad((e as Error).message); } };
  const bring = async (replace: boolean) => { if (!got) return; setBusy(true); try { await restore(got, replace); setGot(null); toast("It’s all back."); } catch { setBad("That didn’t work, and nothing has been changed."); } setBusy(false); };
  return (
    <section>
      <h2>Backup</h2>
      <div className="reading mt-2"><p>Everything you write lives on this device and nowhere else. If you clear your browser or lose your phone, it’s gone. So now and then, save it to a file, and put that somewhere safe. The file isn’t locked: anyone who opens it can read your journal.</p></div>
      {audio.length > 0 && <label className="label mt-3 flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5" checked={sounds} onChange={(e) => setSounds(e.target.checked)} />Put my sound files in it too ({mb.toFixed(1)} MB)</label>}
      <div className="mt-4 flex flex-wrap gap-3"><button type="button" className="btn btn-main" disabled={busy} onClick={save}>Save a backup</button><button type="button" className="btn" disabled={busy} onClick={() => file.current?.click()}>Open a backup</button><input ref={file} type="file" accept=".json,application/json" className="hidden" aria-label="Choose a backup file" onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ""; }} /></div>
      {bad && <Trouble>{bad}</Trouble>}
      {got && (
        <div className="slip mt-5 p-4" role="region" aria-label="What’s in the backup">
          <p className="rubric">{got.made ? `Made on ${new Date(got.made).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}` : "Backup"}</p>
          <p>It has {kinds.filter(([k]) => got.counts[k]).map(([k, one, many]) => `${got.counts[k]} ${got.counts[k] === 1 ? one : many}`).join(", ") || "only your settings"} in it.{got.left > 0 && ` ${got.left} damaged ${got.left === 1 ? "piece" : "pieces"} will be left out.`}</p>
          <div className="mt-3 flex flex-wrap gap-3"><button type="button" className="btn btn-main" disabled={busy} onClick={() => bring(false)}>Add to what’s here</button>{!sure ? <button type="button" className="btn" disabled={busy} onClick={() => setSure(true)}>Replace everything</button> : <button type="button" className="btn !border-berry !text-berry" disabled={busy} onClick={() => bring(true)}>Yes, wipe this device and use the backup</button>}<button type="button" className="link" onClick={() => setGot(null)}>Never mind</button></div>
          <p className="label mt-2 text-faded">Adding keeps whichever copy is newer.</p>
        </div>)}
    </section>
  );
}
