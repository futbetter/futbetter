"use client";

import { useSyncExternalStore } from "react";
import { formatKickoff } from "@/lib/utils";

const noop = () => () => {};

/** Kick-off in the visitor's own time zone. The server doesn't know it, so it sends UTC first. */
export function KickoffTime({ date, timeOnly, dateOnly }: { date: string; timeOnly?: boolean; dateOnly?: boolean }) {
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);
  const opts: Intl.DateTimeFormatOptions = timeOnly ? { day: undefined, month: undefined } : dateOnly ? { weekday: "short", hour: undefined, minute: undefined } : { weekday: "short" };
  return (
    <time dateTime={date}>
      {inBrowser ? formatKickoff(new Date(date), opts) : `${formatKickoff(new Date(date), { ...opts, timeZone: "UTC" })}${dateOnly ? "" : " UTC"}`}
    </time>
  );
}
