import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Bible } from "@/views/Bible";

export const metadata: Metadata = { title: "Bible" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Bible /></Suspense>;
}
