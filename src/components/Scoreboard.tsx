import Link from "next/link";
import { MapPin } from "lucide-react";
import { KickoffTime } from "./KickoffTime";
import { LiveScore, type LatestMatchEvent } from "./LiveScore";
import { TeamBadge } from "./TeamBadge";

type Team = { slug: string; name: string; logoUrl: string | null; primaryColor: string | null };

/** Two teams with the score between them. Date and place go below, so they have the full width on a phone. */
export function Scoreboard({
  match,
  showScore,
  referee,
}: {
  match: {
    status: string;
    homeScore: number | null;
    awayScore: number | null;
    kickoffAt: Date;
    venue: string | null;
    homeTeam: Team;
    awayTeam: Team;
    events?: LatestMatchEvent[];
  };
  showScore: boolean;
  referee?: string | null;
}) {
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-6">
        <TeamSide team={match.homeTeam} />
        {showScore ? (
          <LiveScore
            status={match.status}
            homeScore={match.homeScore}
            awayScore={match.awayScore}
            homeTeamName={match.homeTeam.name}
            awayTeamName={match.awayTeam.name}
            latestEvent={match.events?.[0] ?? null}
            size="lg"
          />
        ) : (
          <span className="text-2xl font-black text-muted">vs</span>
        )}
        <TeamSide team={match.awayTeam} />
      </div>
      <div className="mt-5 text-center">
        <p className="font-semibold">
          <KickoffTime date={match.kickoffAt.toISOString()} />
        </p>
        {(match.venue || referee) && (
          <p className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted">
            {match.venue && (
              <span className="inline-flex items-center gap-1">
                <MapPin size={12} className="shrink-0" /> {match.venue}
              </span>
            )}
            {referee && <span>Referee: {referee}</span>}
          </p>
        )}
      </div>
    </>
  );
}

function TeamSide({ team }: { team: Team }) {
  return (
    <Link href={`/team/${team.slug}`} className="flex flex-col items-center gap-3 self-start text-center font-bold leading-tight transition hover:text-brand">
      <TeamBadge name={team.name} logoUrl={team.logoUrl} color={team.primaryColor} size={76} />
      {team.name}
    </Link>
  );
}
