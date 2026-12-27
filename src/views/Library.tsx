"use client";
import Link from "next/link";
import { Scene } from "@/components/art/emblems";
import { Head, Page, Row } from "@/components/Bits";
import { essays } from "@/data/essays";
export function Library() {
  return (
    <Page>
      <Head title="Library" art={<Scene id="library" />}>Things to think with, people to listen to, and the tool shed.</Head>
      <h2>To think with</h2>
      <ul className="toc mb-9"><Row href="/questions" name="The Big Questions" end={`${essays.length} essays`} /><Row href="/how-to-read" name="How to read a passage" end="a method" /><Row href="/study" name="Study notes" end="195 notes" /><Row href="/shelf" name="Bookshelf" end="paper ones" /></ul>
      <h2>To listen to</h2>
      <ul className="toc mb-9"><Row href="/listen" name="Playlists and sounds" /><Row href="/voices" name="Voices" end="people to follow" /></ul>
      <h2>Other people</h2>
      <ul className="toc mb-9"><Row href="/help" name="Help and company" end="church, and bad nights" /></ul>
      <h2>The shed</h2>
      <ul className="toc"><Row href="/settings" name="Settings and backup" /><Row href="/about" name="Who wrote this, and what to doubt" /></ul>
      <p className="mt-8 text-faded">On a phone, <Link href="/margins">your highlights and notes</Link> are under Journal.</p>
    </Page>
  );
}
