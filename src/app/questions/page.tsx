import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Questions } from "@/views/Questions";

export const metadata: Metadata = { title: "The Big Questions" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Questions /></Suspense>;
}
