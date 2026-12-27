import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Plan } from "@/views/Plan";

export const metadata: Metadata = { title: "Plan" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Plan /></Suspense>;
}
