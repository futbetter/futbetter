"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MAIN_NAV, isNavActive } from "@/lib/nav";

export function MainNav() {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-4 whitespace-nowrap lg:flex xl:gap-6" aria-label="Main">
      {MAIN_NAV.map((item) => {
        const active = isNavActive(pathname, item);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`border-b-2 py-1 text-sm font-bold transition ${
              active ? "border-brand text-foreground" : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
