"use client";
import Link from "next/link";
import { Scene } from "@/components/art/emblems";
import { Head, Page, RuleVine } from "@/components/Bits";
import { Passage } from "@/components/Scripture";
const parts = [
  { n: "Observe", q: "What does it say?", body: ["This is the step that everyone skips. Before you ask what it means, find out what’s there. Read it twice. Read it aloud once.", "Ask what you’d ask of a log file. Who’s here? What happened, and in what order? What word turns up more than once? What did you expect to see that’s missing?"],
    ex: "It’s evening. Jesus is the one who says to go across. There are other boats, and they’re never mentioned again. He’s asleep, on a cushion, which is the sort of detail that you’d only know if you’d been there. There are four questions in the last few verses. And they’re more frightened after the storm than they were in it." },
  { n: "Interpret", q: "What did it mean?", body: ["It wasn’t written to you, though Christians believe that it was written for you. So go by way of the first people who heard it. What kind of writing is it? What comes just before, and just after? What did they know that you don’t?", "Let the clearer parts of the Bible help with the harder ones. Be suspicious if you’ve found something that nobody has noticed in two thousand years."],
    ex: "Jews who knew the Psalms would have known who it is that stills the sea. In Psalm 107:29 it’s God. So “who then is this?” isn’t small talk. Mark’s first readers were being persecuted, and must often have asked whether he was asleep. The story doesn’t promise that no boat ever sinks. It’s about who’s in it." },
  { n: "Apply", q: "So what?", body: ["Keep it small, and make it something that somebody could catch you doing. “Trust God more” isn’t an application. “Tell Ruth on Tuesday that I’m scared about the scan” is.", "Sometimes there’s nothing to do but to know something, or to say thank you. And if your application is always for other people, go back a step."],
    ex: "They woke him. They were rude about it, and he got up. You could be as blunt as that tonight, about the thing that you’ve been politely not mentioning." },
];
export function HowToRead() {
  return (
    <Page>
      <Head title="How to read a passage" art={<Scene id="study" />}>Three steps, which people have used for a long time: observe, interpret, apply. Here they are on one short story.</Head>
      <Passage at="Mark 4:35-41" />
      {parts.map((p) => <section key={p.n}><RuleVine /><h2>{p.n}</h2><p className="rubric">{p.q}</p><div className="reading mt-2">{p.body.map((t) => <p key={t}>{t}</p>)}</div><aside className="mt-5 border-l-[3px] border-moss pl-4 sm:pl-6"><p className="rubric">With this story</p><p className="reading">{p.ex}</p></aside></section>)}
      <RuleVine />
      <h2>Three ways to go wrong</h2>
      <ul className="reading mt-2 list-disc space-y-2 pl-6"><li>Taking one verse off on its own and making a promise out of it. <Link href="/bible?b=JER&c=29&v=11">Jeremiah 29:11</Link> was said to people who’d just been told that it would take seventy years.</li><li>Reading a story as though everybody in it were a good example. Most of them aren’t.</li><li>Only ever doing it by yourself. Someone else will see what you can’t.</li></ul>
      <p className="mt-7"><Link href="/study?r=Luke%2010%3A38-42" className="btn btn-main">Try it on Martha and Mary</Link></p>
    </Page>
  );
}
