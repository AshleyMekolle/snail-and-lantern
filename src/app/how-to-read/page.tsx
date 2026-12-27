import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { HowToRead } from "@/views/HowToRead";

export const metadata: Metadata = { title: "How to read a passage" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><HowToRead /></Suspense>;
}
