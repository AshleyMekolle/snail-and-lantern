"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const tabs = [["/journal", "Writing"], ["/prayers", "Prayers"], ["/wordless", "No words"], ["/margins", "My Margins"]] as const;
export function JournalTabs() {
  const path = usePathname();
  return <nav aria-label="Journal" className="mb-7 border-b border-rule"><ul className="-mb-px flex flex-wrap gap-x-5">{tabs.map(([href, name]) => <li key={href}><Link href={href} aria-current={path === href ? "page" : undefined} className={`label flex min-h-11 items-center border-b-[3px] no-underline ${path === href ? "border-berry font-bold text-ink" : "border-transparent"}`}>{name}</Link></li>)}</ul></nav>;
}
