import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Plans } from "@/views/Plans";

export const metadata: Metadata = { title: "Plans" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Plans /></Suspense>;
}
