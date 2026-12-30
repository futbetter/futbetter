import type { Metadata } from "next";
import Link from "next/link";
import { getLiveMinutes, getMatchesBetween, getUpcomingMatches } from "@/lib/queries";
import { addDays, dayIn, dayRange, dayTitle, isDay, shortDate, startOfDay, visitorTimeZone } from "@/lib/days";
import { isAwaitingResult, isKickedOff } from "@/lib/utils";
import { DayStrip } from "@/components/DayStrip";
import { LiveRefresher } from "@/components/LiveRefresher";
import { isLive, MatchList } from "@/components/MatchList";

export const metadata: Metadata = {
  title: "Live football scores",
  description: "Live scores, results and fixtures from the Premier League, La Liga, Serie A, Bundesliga, Ligue 1 and the Champions League.",
};

export default async function MatchesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [params, timeZone] = await Promise.all([searchParams, visitorTimeZone()]);
  const today = dayIn(new Date(), timeZone);
  const day = isDay(params.day) ? params.day : today;
  const onlyLive = params.show === "live";

  const [all, minutes] = await Promise.all([
    getMatchesBetween(startOfDay(day, timeZone), startOfDay(addDays(day, 1), timeZone)),
    getLiveMinutes(),
  ]);
  const liveCount = all.filter(isLive).length;
  const shown = onlyLive ? all.filter(isLive) : all;

  const next = all.length === 0 && day >= today ? (await getUpcomingMatches(60)).find((m) => dayIn(m.kickoffAt, timeZone) > day) : undefined;
  const nextDay = next && dayIn(next.kickoffAt, timeZone);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <LiveRefresher active={all.some((m) => isKickedOff(m.kickoffAt) && ["SCHEDULED", "LIVE"].includes(m.status) && !isAwaitingResult(m))} />
      <h1 className="mb-4 text-3xl font-black">Live scores</h1>

      <DayStrip
        days={dayRange(today, day, -7, 7)}
        selected={day}
        basePath="/matches"
        before={addDays(day, -1)}
        after={addDays(day, 1)}
        timeZone={timeZone}
      />

      {(liveCount > 0 || onlyLive) && (
        <div className="mb-4 flex gap-4 text-sm font-bold">
          <Link href={day === today ? "/matches" : `/matches?day=${day}`} className={onlyLive ? "text-muted" : "text-foreground"}>
            All ({all.length})
          </Link>
          <Link href={`/matches?day=${day}&show=live`} className={onlyLive ? "text-live" : "text-muted hover:text-live"}>
            Live now ({liveCount})
          </Link>
        </div>
      )}

      <MatchList matches={shown} minutes={minutes} />

      {shown.length === 0 && (
        <p className="rounded-xl border border-border bg-surface p-6 text-muted">
          {onlyLive ? "No match is being played right now." : "No matches in the leagues we follow on this day."}{" "}
          {nextDay && (
            <Link href={`/matches?day=${nextDay}`} className="font-semibold text-brand hover:underline">
              Next matches: {dayTitle(nextDay, today)}, {shortDate(nextDay)}
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
