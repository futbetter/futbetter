"use client";

import { useSyncExternalStore } from "react";
import { formatKickoff } from "@/lib/utils";

const noop = () => () => {};

/** Kick-off in the visitor's own time zone. The server doesn't know it, so it sends UTC first. */
export function KickoffTime({ date, timeOnly }: { date: string; timeOnly?: boolean }) {
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);
  const opts: Intl.DateTimeFormatOptions = timeOnly ? { day: undefined, month: undefined } : { weekday: "short" };
  return (
    <time dateTime={date}>
      {inBrowser ? formatKickoff(new Date(date), opts) : `${formatKickoff(new Date(date), { ...opts, timeZone: "UTC" })} UTC`}
    </time>
  );
}
