import { Suspense } from "react";
import { Waiting } from "@/components/Bits";
import { Today } from "@/views/Today";
export default function Page() { return <Suspense fallback={<main id="main" className="column"><Waiting /></main>}><Today /></Suspense>; }
