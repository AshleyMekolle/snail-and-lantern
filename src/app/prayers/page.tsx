import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Prayers } from "@/views/Prayers";

export const metadata: Metadata = { title: "Prayers" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Prayers /></Suspense>;
}
