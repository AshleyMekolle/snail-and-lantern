import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Study } from "@/views/Study";

export const metadata: Metadata = { title: "Study a passage" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Study /></Suspense>;
}
