import Link from "next/link";
import { Page } from "@/components/Bits";
import { Snail } from "@/components/art/ink";
export default function NotFound() {
  return <Page><svg viewBox="0 0 150 100" className="mb-4 h-32 w-48" aria-hidden="true"><Snail x={10} y={6} asleep lantern={false} /></svg><h1>There’s nothing growing here</h1><p className="mt-4">Either the address is wrong or I moved the path. <Link href="/">Go back to the garden</Link>.</p></Page>;
}
