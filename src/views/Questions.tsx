"use client";
import Link from "next/link";
import { Scene } from "@/components/art/emblems";
import { Head, Page } from "@/components/Bits";
import { essays } from "@/data/essays";
export function Questions() {
  return (
    <Page>
      <Head title="The Big Questions" art={<Scene id="questions" />}>Each of these puts the strongest objection as strongly as I can, and ends with a question and not an answer. Five minutes each.</Head>
      <ol className="toc">{essays.map((e) => <li key={e.id} className="py-5"><h2 className="!text-[1.45rem]"><Link href={`/essay?id=${e.id}`} className="!text-ink decoration-rule">{e.title}</Link></h2><p className="mt-1">{e.blurb}</p><p className="label mt-1 text-faded">With {e.people}</p></li>)}</ol>
    </Page>
  );
}
