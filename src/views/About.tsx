"use client";
import Link from "next/link";
import { Snail } from "@/components/art/ink";
import { Page } from "@/components/Bits";
export function About() {
  return (
    <Page>
      <svg viewBox="-4 -32 150 122" className="h-32 w-40" style={{ "--moonlight": "#f3e2a0" } as React.CSSProperties} aria-hidden="true"><Snail x={0} y={0} /></svg>
      <h1 className="mt-2">Who wrote this, and what to doubt</h1>
      <div className="reading mt-5">
        <p>The plans, essays, prayers and notes were written by an AI, Claude, made by a company called Anthropic. They were written once, and they’re stored here as they are. Nothing in the app is talking to you or listening to you.</p>
        <p>So when a page says “I”, it’s a voice, and not a person with a past. It hasn’t buried anybody, or sat in a pew. The situations under “Somewhere today” are made up. I’ve tried not to say anything that would need a life in order to be true.</p>
        <p>I also can’t tell you what God is saying to you. If anything here seems to, then I’ve written it badly.</p>
        <h2 className="mt-8 mb-2">What has been checked</h2>
        <p>Every Bible verse comes from a stored copy of the World English Bible, and not from memory. Each reference was tested by a program to see that it opens something real. Every quotation from Augustine, Aquinas, Pascal, Julian and Kierkegaard was compared, word for word, with a published translation that is out of copyright, and there’s a link to it. Simone Weil and other modern writers are only summarised.</p>
        <h2 className="mt-8 mb-2">What hasn’t</h2>
        <p>No pastor, priest or scholar has read it. Dates and background, what is “debated”, and how each church’s view is put are my best understanding, and some of it is bound to be too neat. The places most worth taking to someone are the essays on hell, other faiths, free will and the hard parts of the Bible; the days on forgiveness and difficult people, if you’re living with somebody who hurts you; and whatever makes you say, “Can that be right?”</p>
        <p>Where churches differ, I’ve tried to say so without choosing. You’ll be able to tell where I’ve failed.</p>
        <h2 className="mt-8 mb-2">Things it won’t do</h2>
        <p>It doesn’t count days, send reminders, or know who you are. What you write stays <Link href="/settings">on this device</Link>. The only things that ever go to another company are the players for music and video, and only when you open one.</p>
        <h2 className="mt-8 mb-2">With thanks</h2>
        <p>The <a href="https://ebible.org/find/details.php?id=eng-web" target="_blank" rel="noopener noreferrer">World English Bible</a> is in the public domain, and the text has not been changed. “World English Bible” is a trademark of eBible.org. The old translations are from <a href="https://www.gutenberg.org" target="_blank" rel="noopener noreferrer">Project Gutenberg</a>. The typefaces are IM Fell English by Igino Marini, from types cut in the seventeenth century; Literata by TypeTogether; and Atkinson Hyperlegible by the Braille Institute. They’re all under open licences.</p>
      </div>
    </Page>
  );
}
