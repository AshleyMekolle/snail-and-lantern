import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Help } from "@/views/Help";

export const metadata: Metadata = { title: "Help and company" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Help /></Suspense>;
}
