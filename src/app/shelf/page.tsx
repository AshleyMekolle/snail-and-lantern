import type { Metadata } from "next";
import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Shelf } from "@/views/Shelf";

export const metadata: Metadata = { title: "Bookshelf" };
export default function Page() {
  return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Shelf /></Suspense>;
}
