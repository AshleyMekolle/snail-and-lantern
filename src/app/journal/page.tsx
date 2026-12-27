import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Journal } from "@/views/Journal";

export const metadata: Metadata = { title: "Journal" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Journal /></Suspense>;
}
