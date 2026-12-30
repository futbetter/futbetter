import type { Metadata } from "next";
import { getMatchesBetween, getRecentResults } from "@/lib/queries";
import { addDays, dayIn, dayRange, dayTitle, isDay, shortDate, startOfDay, visitorTimeZone } from "@/lib/days";
import { DayStrip } from "@/components/DayStrip";
import { MatchList } from "@/components/MatchList";

export const metadata: Metadata = {
  title: "Results",
  description: "Final scores of football matches in the top leagues, day by day.",
};

/** Finished matches of one day. Opens on the last day that has any. */
export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [params, timeZone, [latest]] = await Promise.all([searchParams, visitorTimeZone(), getRecentResults(1)]);
  const today = dayIn(new Date(), timeZone);
  const day = isDay(params.day) && params.day <= today ? params.day : latest ? dayIn(latest.kickoffAt, timeZone) : today;
  const matches = await getMatchesBetween(startOfDay(day, timeZone), startOfDay(addDays(day, 1), timeZone));
  const finished = matches.filter((m) => m.status === "FINISHED");

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-4 text-3xl font-black">Results</h1>
      <DayStrip
        days={dayRange(today, day, -7, 0)}
        selected={day}
        basePath="/results"
        before={addDays(day, -1)}
        after={day < today ? addDays(day, 1) : undefined}
        timeZone={timeZone}
      />
      <MatchList matches={finished} />
      {finished.length === 0 && (
        <p className="rounded-xl border border-border bg-surface p-6 text-muted">
          No finished matches: {dayTitle(day, today)}, {shortDate(day)}.
        </p>
      )}
    </div>
  );
}
