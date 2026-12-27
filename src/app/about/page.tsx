import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { About } from "@/views/About";

export const metadata: Metadata = { title: "About" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><About /></Suspense>;
}
