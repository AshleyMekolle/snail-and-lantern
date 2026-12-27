import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Essay } from "@/views/Essay";

export const metadata: Metadata = { title: "Essay" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Essay /></Suspense>;
}
