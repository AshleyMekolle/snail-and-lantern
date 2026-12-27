import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Voices } from "@/views/Voices";

export const metadata: Metadata = { title: "Voices" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Voices /></Suspense>;
}
