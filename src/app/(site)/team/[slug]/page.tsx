import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Globe } from "lucide-react";
import { getTeamBySlug, getMatchesForTeam, getTeamNews } from "@/lib/queries";
import { TeamBadge } from "@/components/TeamBadge";
import { MatchCard } from "@/components/MatchCard";
import { ArticleCard } from "@/components/ArticleCard";
import { LeagueTable } from "@/components/LeagueTable";
import { PhotoCredit } from "@/components/PhotoCredit";
import { findRow, getLeague } from "@/lib/feed/details";
import { groundPhoto } from "@/lib/photos";
import { LiveRefresher } from "@/components/LiveRefresher";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://futbetter.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const team = await getTeamBySlug(slug);
  if (!team) return {};
  return {
    title: team.name,
    description: `${team.name} fixtures, results, news and analysis on FutBetter.`,
    alternates: { canonical: `${SITE_URL}/team/${slug}` },
  };
}

export default async function TeamPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const team = await getTeamBySlug(slug);
  if (!team) notFound();

  const [matches, relatedNews, league] = await Promise.all([getMatchesForTeam(team.id), getTeamNews([team.name], 6), getLeague(team.competition?.slug)]);
  const ground = groundPhoto(team.slug);
  const row = findRow(league, team.slug);
  const all = league?.groups.find((g) => g.rows.some((r) => r.slug === team.slug))?.rows ?? [];
  // Two places above and two below, always five rows.
  const start = row ? Math.max(0, Math.min(all.indexOf(row) - 2, all.length - 5)) : 0;
  const upcoming = matches.filter((m) => m.status === "SCHEDULED" || m.status === "LIVE").reverse().slice(0, 6);
  const results = matches.filter((m) => m.status === "FINISHED").slice(0, 6);
  const hasLive = matches.some((m) => m.status === "LIVE");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <LiveRefresher active={hasLive} />
      <div className="card mb-8 flex items-center gap-4 p-6">
        <TeamBadge name={team.name} logoUrl={team.logoUrl} color={team.primaryColor} size={72} />
        <div>
          <h1 className="text-2xl font-black">{team.name}</h1>
          <p className="text-sm text-muted">
            {team.country ?? ""} {team.competition?.name ? `· ${team.competition.name}` : ""}
          </p>
          {team.website && (
            <a
              href={team.website}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-xs text-brand hover:underline"
            >
              <Globe size={12} /> Official website
            </a>
          )}
        </div>
      </div>

      {team.description && <p className="mb-8 text-sm leading-relaxed text-muted">{team.description}</p>}

      {(row || ground) && (
        <section className="mb-10 grid items-start gap-6 lg:grid-cols-2">
          {row && (
            <div>
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-lg font-bold">{team.competition!.name} table</h2>
                <Link href={`/rankings?league=${team.competition!.slug}`} className="text-sm font-semibold text-brand hover:underline">
                  Full table
                </Link>
              </div>
              <LeagueTable rows={all.slice(start, start + 5)} highlight={[team.slug]} />
            </div>
          )}
          {ground && (
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ground.src} alt={ground.what} className="aspect-video w-full rounded-xl object-cover" />
              <figcaption className="mt-2">
                <PhotoCredit credits={[ground]} />
              </figcaption>
            </figure>
          )}
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-bold">Upcoming Fixtures</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((m) => (
              <MatchCard key={m.id} match={{ ...m, competitionName: m.competition?.name, kickoffAt: m.kickoffAt.toString() }} />
            ))}
          </div>
        </section>
      )}

      {results.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-bold">Recent Results</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((m) => (
              <MatchCard key={m.id} match={{ ...m, competitionName: m.competition?.name, kickoffAt: m.kickoffAt.toString() }} />
            ))}
          </div>
        </section>
      )}

      {relatedNews.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-bold">Related News</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedNews.map((a) => (
              <ArticleCard key={a.id} article={{ ...a, publishAt: a.publishAt?.toString() }} />
            ))}
          </div>
        </section>
      )}

      {team.competition && (
        <p className="mt-8 text-xs text-muted">
          Competing in{" "}
          <Link href={`/competition/${team.competition.slug}`} className="text-brand hover:underline">
            {team.competition.name}
          </Link>
        </p>
      )}
    </div>
  );
}
