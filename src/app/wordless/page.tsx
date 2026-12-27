import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Wordless } from "@/views/Wordless";

export const metadata: Metadata = { title: "No words today" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Wordless /></Suspense>;
}
