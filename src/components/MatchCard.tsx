import Link from "next/link";
import { TeamBadge } from "./TeamBadge";
import { Countdown } from "./Countdown";
import { LiveScore, type LatestMatchEvent } from "./LiveScore";
import { KickoffTime } from "./KickoffTime";
import { isAwaitingResult, isKickedOff } from "@/lib/utils";

export interface MatchCardData {
  slug: string;
  competitionName?: string | null;
  kickoffAt: string | Date;
  status: string;
  homeScore?: number | null;
  awayScore?: number | null;
  homeTeam: { name: string; logoUrl?: string | null; primaryColor?: string | null };
  awayTeam: { name: string; logoUrl?: string | null; primaryColor?: string | null };
  isMatchOfTheDay?: boolean;
  events?: LatestMatchEvent[];
}

export function MatchCard({ match }: { match: MatchCardData }) {
  const kickoff = new Date(match.kickoffAt);
  const finished = match.status === "FINISHED";
  const live = match.status === "LIVE" && !isAwaitingResult(match);
  const awaiting = isAwaitingResult(match);
  const latestEvent = match.events?.[0] ?? null;

  return (
    <Link
      href={`/match/${match.slug}`}
      className={`card card-hover group relative flex flex-col gap-3 p-4 pt-5 ${live ? "live-border" : ""}`}
    >
      {(live || match.isMatchOfTheDay) && <span className={`corner-wedge ${live ? "is-live" : ""}`} />}

      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-bold uppercase tracking-wider text-muted transition group-hover:text-brand">
          {match.competitionName ?? "Football"}
        </span>
        {match.isMatchOfTheDay && !live && <span className="tag tag-gold shrink-0">★ Big match</span>}
        {live && <span className="tag tag-live shrink-0">● LIVE</span>}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-center">
        <TeamCol team={match.homeTeam} />

        <div className="flex flex-col items-center gap-1">
          {finished || live ? (
            <LiveScore
              status={match.status}
              homeScore={match.homeScore}
              awayScore={match.awayScore}
              homeTeamName={match.homeTeam.name}
              awayTeamName={match.awayTeam.name}
              latestEvent={latestEvent}
            />
          ) : (
            <>
              <span className="text-lg font-black leading-tight">
                <KickoffTime date={kickoff.toISOString()} timeOnly />
              </span>
              <span className="text-[11px] text-muted">
                <KickoffTime date={kickoff.toISOString()} dateOnly />
              </span>
            </>
          )}
        </div>

        <TeamCol team={match.awayTeam} />
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
        <span className="text-xs text-muted">
          {finished || live ? (
            <KickoffTime date={kickoff.toISOString()} />
          ) : awaiting ? (
            "Result not added yet"
          ) : (
            <Countdown target={kickoff.toISOString()} />
          )}
        </span>
        <span
          className={`tag shrink-0 transition ${
            finished || isKickedOff(kickoff)
              ? "text-muted group-hover:text-brand"
              : "tag-brand"
          }`}
        >
          {finished ? "View result" : isKickedOff(kickoff) ? "View match" : "Preview & vote"}
        </span>
      </div>
    </Link>
  );
}

function TeamCol({ team }: { team: MatchCardData["homeTeam"] }) {
  return (
    <div className="flex flex-col items-center gap-1.5 self-start">
      <TeamBadge name={team.name} logoUrl={team.logoUrl} color={team.primaryColor} size={36} />
      <span className="text-xs font-semibold leading-tight">{team.name}</span>
    </div>
  );
}
