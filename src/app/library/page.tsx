import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Library } from "@/views/Library";

export const metadata: Metadata = { title: "Library" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Library /></Suspense>;
}
