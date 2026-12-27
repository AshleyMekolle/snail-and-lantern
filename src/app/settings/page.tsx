import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Settings } from "@/views/Settings";

export const metadata: Metadata = { title: "Settings and backup" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Settings /></Suspense>;
}
