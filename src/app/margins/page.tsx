import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Margins } from "@/views/Margins";

export const metadata: Metadata = { title: "My Margins" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Margins /></Suspense>;
}
