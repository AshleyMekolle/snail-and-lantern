"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookIcon, JournalIcon, LanternIcon, PathIcon, ShelfIcon } from "./art/icons";
import { NavVine, WallTop } from "./art/Vines";

const items = [
  { href: "/", name: "Today", icon: LanternIcon, under: ["/start"] },
  { href: "/bible", name: "Bible", icon: BookIcon, under: ["/study"] },
  { href: "/plans", name: "Plans", icon: PathIcon, under: ["/plan", "/plan-maker"] },
  { href: "/journal", name: "Journal", icon: JournalIcon, under: ["/prayers", "/wordless", "/margins"] },
  { href: "/library", name: "Library", icon: ShelfIcon, under: ["/questions", "/essay", "/shelf", "/listen", "/voices", "/help", "/settings", "/about", "/how-to-read"] },
];
export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 lg:inset-y-0 lg:right-auto lg:left-0 lg:w-[13.5rem]">
      <WallTop />
      <NavVine />
      <ul className="relative flex justify-around bg-[var(--wall)] pb-[env(safe-area-inset-bottom)] lg:mt-28 lg:flex-col lg:gap-6 lg:bg-transparent lg:pl-14">
        {items.map(({ href, name, icon: Icon, under }) => {
          const here = path === href || under.includes(path);
          return (
            <li key={href} className="flex-1 lg:flex-none">
              <Link href={href} aria-current={path === href ? "page" : here ? "true" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 py-1.5 font-label text-[.95rem] no-underline lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:text-[1.05rem] ${here ? "font-bold text-ink" : "text-ink/85"}`}>
                <span className={`rounded-[50%_44%_52%_48%] p-1 ${here ? "bg-marigold text-[#1e2a3a]" : ""}`}><Icon /></span>{name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
