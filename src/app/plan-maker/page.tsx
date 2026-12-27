import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { PlanMaker } from "@/views/PlanMaker";

export const metadata: Metadata = { title: "Make a plan" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><PlanMaker /></Suspense>;
}
