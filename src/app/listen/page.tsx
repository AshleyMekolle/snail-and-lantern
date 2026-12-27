import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Listen } from "@/views/Listen";

export const metadata: Metadata = { title: "Listening" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Listen /></Suspense>;
}
