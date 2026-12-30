import { cookies, headers } from "next/headers";

/** So "today" is the visitor's today: what their device told us, or else what Vercel makes of their address. */
export async function visitorTimeZone() {
  const own = (await cookies()).get("tz")?.value;
  return (own && known(own)) || known((await headers()).get("x-vercel-ip-timezone")) || "UTC";
}

function known(zone: string | null) {
  if (!zone) return null;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return zone;
  } catch {
    return null;
  }
}

export const dayIn = (date: Date, timeZone: string) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(date);

export function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^20\d\d-\d\d-\d\d$/.test(value)) return false;
  return !Number.isNaN(Date.parse(`${value}T12:00:00Z`)) && addDays(value, 0) === value;
}

/** The moment a calendar day starts in a time zone. */
export function startOfDay(day: string, timeZone: string) {
  const utc = new Date(`${day}T00:00:00Z`).getTime();
  const offset = (at: number) => {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
      }).formatToParts(new Date(at)).map((p) => [p.type, p.value])
    );
    return Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second) - at;
  };
  const guess = utc - offset(utc);
  return new Date(utc - offset(guess)); // second pass covers clock changes
}

const format = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

export const shortDate = (day: string) => format(day, { day: "numeric", month: "short" });

export function dayTitle(day: string, today: string) {
  if (day === today) return "Today";
  if (day === addDays(today, 1)) return "Tomorrow";
  if (day === addDays(today, -1)) return "Yesterday";
  return format(day, { weekday: "short" });
}

/** Days around today for the day strip. A chosen day outside them moves the strip there. */
export function dayRange(today: string, chosen: string, from: number, to: number) {
  const inside = chosen >= addDays(today, from) && chosen <= addDays(today, to);
  const start = inside ? addDays(today, from) : addDays(chosen, from);
  return Array.from({ length: to - from + 1 }, (_, i) => addDays(start, i)).map((day) => ({
    day,
    title: dayTitle(day, today),
    date: shortDate(day),
  }));
}
