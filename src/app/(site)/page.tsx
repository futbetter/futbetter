import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFeaturedMatch, getUpcomingMatches, getRecentResults, getArticles, getTrendingArticles } from "@/lib/queries";
import { getVoteTally } from "@/lib/actions/votes";
import { MatchCard } from "@/components/MatchCard";
import { ArticleCard } from "@/components/ArticleCard";
import { PredictionBox } from "@/components/PredictionBox";
import { VoteWidget } from "@/components/VoteWidget";
import { TeamBadge } from "@/components/TeamBadge";
import { Countdown } from "@/components/Countdown";
import { KickoffTime } from "@/components/KickoffTime";
import { LiveScore } from "@/components/LiveScore";
import { LiveRefresher } from "@/components/LiveRefresher";
import { Headlines } from "@/components/Headlines";
import { AdSlot } from "@/components/AdSlot";
import { isKickedOff, isVotingLocked } from "@/lib/utils";
import { DEALS, RUMOURS, YOUTUBE_URL } from "@/lib/nav";

export default async function HomePage() {
  const featured = await getFeaturedMatch();
  const [upcoming, results, analysis, news, transfers, trending, tally] = await Promise.all([
    getUpcomingMatches(6, featured?.id),
    getRecentResults(3),
    getArticles({ type: "ANALYSIS", limit: 3 }),
    getArticles({ type: "NEWS", notCategory: [DEALS, RUMOURS], limit: 3 }),
    getArticles({ category: [DEALS, RUMOURS], limit: 3 }),
    getTrendingArticles(5),
    featured ? getVoteTally(featured.id) : null,
  ]);
  const live = featured?.status === "LIVE";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <LiveRefresher active={live || upcoming.some((m) => isKickedOff(m.kickoffAt))} />

      <section className="mb-10">
        <h1 className="max-w-2xl text-3xl font-black leading-tight sm:text-4xl">
          Live football scores, news and predictions
        </h1>
        <p className="mt-3 max-w-xl text-muted">
          Follow the top leagues live, read the news, then vote for who you think will win.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/matches" className="rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-black hover:bg-brand-dark">
            Live scores
          </Link>
          <a
            href={YOUTUBE_URL}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-border-strong px-5 py-2.5 text-sm font-bold hover:bg-surface"
          >
            Watch on YouTube
          </a>
        </div>
      </section>

      <AdSlot code="AD_HOME_TOP" className="mb-10" />

      {featured && tally && (
        <section className="mb-12">
          <SectionHeader title={live ? "Live now" : "Next big match"} />
          <div className="grid gap-4 lg:grid-cols-3">
            <div className={`card relative p-6 lg:col-span-2 ${live ? "live-border" : ""}`}>
              <div className="mb-5 flex items-center justify-between text-sm">
                <span className="font-semibold text-muted">{featured.competition?.name ?? "Football"}</span>
                {!live && <Countdown target={featured.kickoffAt.toString()} />}
              </div>
              <div className="grid grid-cols-3 items-center gap-4 text-center">
                <FeaturedTeam team={featured.homeTeam} />
                <div>
                  {live ? (
                    <LiveScore
                      status={featured.status}
                      homeScore={featured.homeScore}
                      awayScore={featured.awayScore}
                      homeTeamName={featured.homeTeam.name}
                      awayTeamName={featured.awayTeam.name}
                      latestEvent={featured.events?.[0] ?? null}
                      size="lg"
                    />
                  ) : (
                    <span className="text-2xl font-black text-muted">vs</span>
                  )}
                  <p className="mt-2 text-sm font-semibold">
                    <KickoffTime date={featured.kickoffAt.toISOString()} />
                  </p>
                  {featured.venue && <p className="text-xs text-muted">{featured.venue}</p>}
                </div>
                <FeaturedTeam team={featured.awayTeam} />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/match/${featured.slug}`} className="btn-angled">
                  Open the match <ArrowRight size={15} />
                </Link>
                {(featured.homeForm || featured.awayForm || featured.h2hNotes) && (
                  <Link href={`/match/${featured.slug}#analysis`} className="btn-angled-outline">
                    Read analysis
                  </Link>
                )}
                <a
                  href="https://stake.com/?c=bo4ixMU7"
                  target="_blank"
                  rel="noopener sponsored"
                  className="btn-angled !bg-[#00e701] !text-black hover:!brightness-110"
                >
                  BET ON STAKE ↗
                </a>
              </div>
            </div>
            <VoteWidget
              matchId={featured.id}
              homeTeam={featured.homeTeam}
              awayTeam={featured.awayTeam}
              initialTally={tally}
              locked={isVotingLocked(featured.votingLocked, featured.kickoffAt)}
            />
          </div>
        </section>
      )}

      <ArticleSection title="News" href="/news" articles={news} />

      <ArticleSection title="Transfers and rumours" href="/transfers" articles={transfers} />

      {upcoming.length > 0 && (
        <section className="mb-12">
          <SectionHeader title="Upcoming matches" href="/matches" />
          <MatchGrid matches={upcoming} />
        </section>
      )}

      {results.length > 0 && (
        <section className="mb-12">
          <SectionHeader title="Latest results" href="/results" />
          <MatchGrid matches={results} />
        </section>
      )}

      <AdSlot code="AD_HOME_MIDDLE" className="mb-12" />

      <ArticleSection title="Analysis" href="/analysis" articles={analysis} />

      <div className="grid items-start gap-8 lg:grid-cols-2">
        {featured && tally && (
          <section>
            <SectionHeader title="Match prediction" />
            <PredictionBox
              homeTeamName={featured.homeTeam.name}
              awayTeamName={featured.awayTeam.name}
              tally={tally}
              predictionWinner={featured.predictionWinner}
              predictionConfidence={featured.predictionConfidence}
              predictionScoreHome={featured.predictionScoreHome}
              predictionScoreAway={featured.predictionScoreAway}
              predictionReasoning={featured.predictionReasoning}
              predictionKeyFactors={featured.predictionKeyFactors}
              expertName={featured.expertName}
              expertWinner={featured.expertWinner}
              expertConfidence={featured.expertConfidence}
            />
          </section>
        )}
        {trending.length > 0 && (
          <section>
            <SectionHeader title="Most read" />
            <ol className="card space-y-3 p-4">
              {trending.map((a, i) => (
                <li key={a.id}>
                  <Link
                    href={`/${a.type === "NEWS" ? "news" : "analysis"}/${a.slug}`}
                    className="flex gap-3 text-sm hover:text-brand"
                  >
                    <span className="font-black text-muted">{i + 1}</span>
                    <span className="line-clamp-2">{a.title}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      <AdSlot code="AD_HOME_SIDEBAR" className="mt-10" />

      <Headlines limit={5} className="mt-12" />
    </div>
  );
}

function FeaturedTeam({ team }: { team: { name: string; logoUrl: string | null; primaryColor: string | null } }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <TeamBadge name={team.name} logoUrl={team.logoUrl} color={team.primaryColor} size={72} />
      <span className="font-bold">{team.name}</span>
    </div>
  );
}

function MatchGrid({ matches }: { matches: Awaited<ReturnType<typeof getUpcomingMatches>> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {matches.map((m) => (
        <MatchCard key={m.id} match={{ ...m, competitionName: m.competition?.name, kickoffAt: m.kickoffAt.toString() }} />
      ))}
    </div>
  );
}

function ArticleSection({
  title,
  href,
  articles,
}: {
  title: string;
  href: string;
  articles: Awaited<ReturnType<typeof getArticles>>;
}) {
  if (articles.length === 0) return null;
  return (
    <section className="mb-12">
      <SectionHeader title={title} href={href} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <ArticleCard key={a.id} article={{ ...a, publishAt: a.publishAt?.toString() }} />
        ))}
      </div>
    </section>
  );
}

function SectionHeader({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-xl font-black">{title}</h2>
      {href && (
        <Link href={href} className="flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          View all <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}
