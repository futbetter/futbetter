"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type StripDay = { day: string; title: string; date: string };

const arrow = "flex w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground";

/** Days in a row, the chosen one in the middle, with arrows to the day before and after. */
export function DayStrip({
  days,
  selected,
  basePath,
  before,
  after,
  timeZone,
}: {
  days: StripDay[];
  selected: string;
  basePath: string;
  before?: string;
  after?: string;
  timeZone: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const href = (day: string) => `${basePath}?day=${day}`;

  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>("[aria-current]");
    if (row.current && el) row.current.scrollLeft = el.offsetLeft - (row.current.clientWidth - el.offsetWidth) / 2;
  }, [selected]);

  // The server guesses the time zone from the visitor's address. If the device disagrees, the device is right.
  useEffect(() => {
    const own = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!own || own === timeZone || document.cookie.includes(`tz=${encodeURIComponent(own)}`)) return;
    document.cookie = `tz=${encodeURIComponent(own)}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }, [timeZone, router]);

  return (
    <nav className="mb-5 flex gap-2" aria-label="Day">
      {before ? <Link href={href(before)} className={arrow} aria-label="Day before"><ChevronLeft size={18} /></Link> : null}
      <div ref={row} className="scrollbar-none relative flex flex-1 gap-1.5 overflow-x-auto">
        {days.map((d) => (
          <Link
            key={d.day}
            href={href(d.day)}
            aria-current={d.day === selected ? "date" : undefined}
            className={`min-w-20 shrink-0 rounded-lg border px-3 py-1.5 text-center ${
              d.day === selected ? "border-brand bg-brand/10 text-brand" : "border-border text-muted hover:text-foreground"
            }`}
          >
            <span className="block text-sm font-bold">{d.title}</span>
            <span className="block text-xs">{d.date}</span>
          </Link>
        ))}
      </div>
      {after ? <Link href={href(after)} className={arrow} aria-label="Day after"><ChevronRight size={18} /></Link> : null}
    </nav>
  );
}
