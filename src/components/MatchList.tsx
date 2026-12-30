import Link from "next/link";
import type { getMatchesBetween } from "@/lib/queries";
import { competitionRank } from "@/lib/feed/config";
import { isAwaitingResult } from "@/lib/utils";
import { KickoffTime } from "./KickoffTime";
import { TeamBadge } from "./TeamBadge";

type Match = Awaited<ReturnType<typeof getMatchesBetween>>[number];

export const isLive = (m: Match) => m.status === "LIVE" && !isAwaitingResult(m);

/** Matches of one day, league by league. */
export function MatchList({ matches, minutes }: { matches: Match[]; minutes?: Map<string, string> }) {
  const groups = new Map<string, Match[]>();
  for (const m of matches) {
    const key = m.competition?.slug ?? "";
    groups.set(key, [...(groups.get(key) ?? []), m]);
  }
  const sorted = [...groups].sort(([a], [b]) => competitionRank(a) - competitionRank(b));
  return (
    <>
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
            <MatchRow key={m.id} match={m} live={isLive(m)} minute={minutes?.get(m.id)} />
          ))}
        </section>
      ))}
    </>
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
