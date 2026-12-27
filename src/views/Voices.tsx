"use client";
import Link from "next/link";
import { useState } from "react";
import { Scene } from "@/components/art/emblems";
import { Head, Page, RuleVine } from "@/components/Bits";
import { AddTo, TrackPlayer } from "@/components/listen/Player";
import { voices } from "@/data/voices";
export function Voices() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Page>
      <Head title="Voices" art={<Scene id="voices" />}>People on YouTube worth following, from different branches of the same tree. I’ve said where each of them stands.</Head>
      <p>Pick two, not fifteen. Each has one video to begin with, so that you don’t have to face a feed. Someone on a screen can teach you, but they can’t notice that you’ve gone quiet. <Link href="/help">Look for people who can</Link>.</p>
      {voices.map((g) => (
        <section key={g.title}><RuleVine /><h2>{g.title}</h2><p className="text-faded">{g.line}</p>
          <ul>{g.list.map((v) => (
            <li key={v.channel} className="border-b border-rule py-6 last:border-0">
              <h3>{v.name}</h3><p className="rubric">{v.stands}</p><p className="mt-2">{v.why}</p>{v.careful && <p className="mt-1 italic">{v.careful}</p>}
              <p className="mt-3"><span className="label text-faded">Begin with: </span>{v.video.title}</p>
              <div className="mt-3"><TrackPlayer track={{ id: v.video.id, kind: "youtube", url: `https://www.youtube.com/watch?v=${v.video.id}`, title: v.video.title, note: "" }} open={open === v.video.id} onOpen={() => setOpen(v.video.id)} /></div>
              <div className="mt-1 flex flex-wrap items-center gap-x-5"><a className="link inline-flex items-center" href={`https://www.youtube.com/channel/${v.channel}`} target="_blank" rel="noopener noreferrer">{v.name}’s channel</a><AddTo url={`https://www.youtube.com/watch?v=${v.video.id}`} title={v.video.title} note={v.name} /></div>
            </li>))}</ul></section>))}
      <p className="label mt-8 text-faded">None of these people know about this app, and nobody has paid to be here. I can’t vouch for everything any of them has ever said. If something sounds off, take it to a person you trust.</p>
    </Page>
  );
}
