"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Nobody keeps a page open longer than this, and browsers can't time much longer waits.
const MAX_DELAY_MS = 24 * 60 * 60 * 1000;

/**
 * Silently re-fetches the current route's server data on an interval.
 * Mount this (once per page) with `active` set to true whenever the page is
 * showing a LIVE match — it keeps scores, goal events and vote tallies
 * fresh without a full page reload or any client-side data-fetching layer
 * of its own. Renders nothing.
 *
 * With `startsAt` (the next kick-off) a page opened before the match starts
 * refreshing by itself when that time comes.
 */
export function LiveRefresher({
  active,
  startsAt,
  intervalMs = 20000,
}: {
  active: boolean;
  startsAt?: string;
  intervalMs?: number;
}) {
  const router = useRouter();

  useEffect(() => {
    if (!active && !startsAt) return;
    const delay = active ? 0 : Math.max(0, new Date(startsAt!).getTime() - Date.now());
    if (delay > MAX_DELAY_MS) return;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      interval = setInterval(() => router.refresh(), intervalMs);
    }, delay);
    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, [active, startsAt, intervalMs, router]);

  return null;
}
