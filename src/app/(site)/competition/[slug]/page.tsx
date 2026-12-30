import type { Metadata } from "next";
import { SectionTitle } from "@/components/SectionTitle";
import { notFound } from "next/navigation";
import { getCompetitionBySlug, getMatchesForCompetition } from "@/lib/queries";
import { MatchCard } from "@/components/MatchCard";
import { TeamBadge } from "@/components/TeamBadge";
import { LeagueTable } from "@/components/LeagueTable";
import { TopScorers } from "@/components/TopScorers";
import { getLeague } from "@/lib/feed/details";
import { LiveRefresher } from "@/components/LiveRefresher";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://futbetter.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const competition = await getCompetitionBySlug(slug);
  if (!competition) return {};
  return {
    title: competition.name,
    description: `${competition.name} fixtures, results and FutBetter predictions.`,
    alternates: { canonical: `${SITE_URL}/competition/${slug}` },
  };
}

export default async function CompetitionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const competition = await getCompetitionBySlug(slug);
  if (!competition) notFound();

  const [matches, league] = await Promise.all([getMatchesForCompetition(competition.id), getLeague(slug)]);
  const upcoming = matches.filter((m) => m.status !== "FINISHED").slice(0, 12);
  const finished = matches.filter((m) => m.status === "FINISHED").reverse().slice(0, 12); // newest first
  const hasLive = matches.some((m) => m.status === "LIVE");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <LiveRefresher active={hasLive} />
      <div className="card mb-8 flex items-center gap-4 p-4 sm:p-6">
        <TeamBadge name={competition.name} logoUrl={competition.logoUrl} size={64} />
        <div>
          <h1 className="text-2xl font-black">{competition.name}</h1>
          <p className="text-sm text-muted">{competition.country} {competition.season ? `· ${competition.season}` : ""}</p>
        </div>
      </div>

      {competition.description && <p className="mb-8 text-sm text-muted">{competition.description}</p>}

      {league && (
        <div className="mb-10 grid items-start gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <SectionTitle>Table</SectionTitle>
            {league.groups.map((g) => (
              <div key={g.name}>
                {g.name && <h3 className="mb-2 font-bold">{g.name}</h3>}
                <LeagueTable rows={g.rows} />
              </div>
            ))}
          </div>
          <TopScorers scorers={league.scorers} />
        </div>
      )}

      <SectionTitle>Fixtures</SectionTitle>
      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {upcoming.map((m) => (
          <MatchCard key={m.id} match={{ ...m, competitionName: competition.name, kickoffAt: m.kickoffAt.toString() }} />
        ))}
        {upcoming.length === 0 && <p className="text-sm text-muted">No upcoming fixtures.</p>}
      </div>

      {finished.length > 0 && (
        <>
          <SectionTitle>Results</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {finished.map((m) => (
              <MatchCard key={m.id} match={{ ...m, competitionName: competition.name, kickoffAt: m.kickoffAt.toString() }} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
