import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Start } from "@/views/Start";

export const metadata: Metadata = { title: "Start here" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Start /></Suspense>;
}
