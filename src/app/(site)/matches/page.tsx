import type { Metadata } from "next";
import Link from "next/link";
import { getLiveMinutes, getMatchesBetween, getUpcomingMatches } from "@/lib/queries";
import { competitionRank } from "@/lib/feed/config";
import { addDays, dayIn, isDay, startOfDay, visitorTimeZone } from "@/lib/days";
import { isAwaitingResult, isKickedOff } from "@/lib/utils";
import { KickoffTime } from "@/components/KickoffTime";
import { LiveRefresher } from "@/components/LiveRefresher";
import { TeamBadge } from "@/components/TeamBadge";

export const metadata: Metadata = {
  title: "Live football scores",
  description: "Live scores, results and fixtures from the Premier League, La Liga, Serie A, Bundesliga, Ligue 1 and the Champions League.",
};

type Match = Awaited<ReturnType<typeof getMatchesBetween>>[number];

const label = (day: string, today: string) => {
  if (day === today) return "Today";
  if (day === addDays(today, 1)) return "Tomorrow";
  if (day === addDays(today, -1)) return "Yesterday";
  return new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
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
  const isLive = (m: Match) => m.status === "LIVE" && !isAwaitingResult(m);
  const liveCount = all.filter(isLive).length;
  const shown = onlyLive ? all.filter(isLive) : all;

  const groups = new Map<string, Match[]>();
  for (const m of shown) {
    const key = m.competition?.slug ?? "";
    groups.set(key, [...(groups.get(key) ?? []), m]);
  }
  const sorted = [...groups].sort(([a], [b]) => competitionRank(a) - competitionRank(b));
  const next = all.length === 0 && day >= today ? (await getUpcomingMatches(60)).find((m) => dayIn(m.kickoffAt, timeZone) > day) : undefined;
  const nextDay = next && dayIn(next.kickoffAt, timeZone);

  // Starts the day before the chosen one, so the chosen day is always in view on a phone.
  const days = Array.from({ length: 7 }, (_, i) => addDays(day, i - 1));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <LiveRefresher active={all.some((m) => isKickedOff(m.kickoffAt) && ["SCHEDULED", "LIVE"].includes(m.status) && !isAwaitingResult(m))} />
      <h1 className="mb-4 text-3xl font-black">Live scores</h1>

      <nav className="scrollbar-none -mx-4 mb-4 flex gap-2 overflow-x-auto px-4" aria-label="Day">
        {days.map((d) => (
          <Link
            key={d}
            href={d === today ? "/matches" : `/matches?day=${d}`}
            aria-current={d === day ? "date" : undefined}
            className={`shrink-0 rounded-lg border px-3 py-2 text-sm font-bold ${
              d === day ? "border-brand bg-brand/10 text-brand" : "border-border text-muted hover:text-foreground"
            }`}
          >
            {label(d, today)}
          </Link>
        ))}
      </nav>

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

      {sorted.map(([slug, list]) => (
        <section key={slug} className="mb-5 overflow-hidden rounded-xl border border-border bg-surface">
          <h2 className="flex items-center gap-3 border-b border-border bg-surface-2 px-4 py-2.5 text-sm font-bold">
            {list[0].competition ? (
              <>
                <TeamBadge name={list[0].competition.name} logoUrl={list[0].competition.logoUrl} size={24} />
                <Link href={`/competition/${slug}`} className="hover:text-brand">{list[0].competition.name}</Link>
                <span className="font-normal text-muted">{list[0].competition.country}</span>
              </>
            ) : (
              "Other matches"
            )}
          </h2>
          {list.map((m) => (
            <MatchRow key={m.id} match={m} live={isLive(m)} minute={minutes.get(m.id)} />
          ))}
        </section>
      ))}

      {shown.length === 0 && (
        <p className="rounded-xl border border-border bg-surface p-6 text-muted">
          {onlyLive ? "No match is being played right now." : "No matches in the leagues we follow on this day."}{" "}
          {nextDay && (
            <Link href={`/matches?day=${nextDay}`} className="font-semibold text-brand hover:underline">
              Next matches: {label(nextDay, today)}
            </Link>
          )}
        </p>
      )}
    </div>
  );
}

function MatchRow({ match: m, live, minute }: { match: Match; live: boolean; minute?: string }) {
  const finished = m.status === "FINISHED";
  const scored = live || finished;
  const winner = finished ? Math.sign((m.homeScore ?? 0) - (m.awayScore ?? 0)) : 0;

  return (
    <Link href={`/match/${m.slug}`} className="flex items-center gap-4 border-b border-border px-4 py-3 last:border-0 hover:bg-surface-2">
      <span className={`w-20 shrink-0 text-sm ${live ? "font-bold text-live" : "text-muted"}`}>
        {live ? (minute ?? "Live") : finished ? "Finished" : m.status === "POSTPONED" ? "Postponed" : m.status === "CANCELLED" ? "Cancelled" : (
          <KickoffTime date={m.kickoffAt.toISOString()} timeOnly />
        )}
      </span>
      <span className="min-w-0 flex-1 space-y-1.5">
        <TeamLine team={m.homeTeam} score={scored ? m.homeScore : null} strong={winner > 0} live={live} />
        <TeamLine team={m.awayTeam} score={scored ? m.awayScore : null} strong={winner < 0} live={live} />
      </span>
    </Link>
  );
}

function TeamLine({ team, score, strong, live }: { team: Match["homeTeam"]; score: number | null; strong: boolean; live: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <TeamBadge name={team.name} logoUrl={team.logoUrl} color={team.primaryColor} size={24} />
      <span className={`truncate ${strong ? "font-bold" : ""}`}>{team.name}</span>
      {score !== null && <span className={`ml-auto pl-3 font-bold ${live ? "text-live" : ""}`}>{score}</span>}
    </span>
  );
}
