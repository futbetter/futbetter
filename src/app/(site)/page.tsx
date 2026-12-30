import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFeaturedMatch, getUpcomingMatches, getRecentResults, getArticles, getTrendingArticles, getPicks } from "@/lib/queries";
import { getVoteTally } from "@/lib/actions/votes";
import { MatchCard } from "@/components/MatchCard";
import { ArticleCard } from "@/components/ArticleCard";
import { PickCards } from "@/components/Tips";
import { StakeBanner } from "@/components/StakeBanner";
import { VoteWidget } from "@/components/VoteWidget";
import { Countdown } from "@/components/Countdown";
import { Scoreboard } from "@/components/Scoreboard";
import { SectionTitle } from "@/components/SectionTitle";
import { LiveRefresher } from "@/components/LiveRefresher";
import { Headlines } from "@/components/Headlines";
import { AdSlot } from "@/components/AdSlot";
import { isKickedOff, isVotingLocked } from "@/lib/utils";
import { DEALS, RUMOURS, YOUTUBE_URL } from "@/lib/nav";

export default async function HomePage() {
  const featured = await getFeaturedMatch();
  const [upcoming, results, analysis, news, transfers, trending, tally, picks] = await Promise.all([
    getUpcomingMatches(6, featured?.id),
    getRecentResults(3),
    getArticles({ type: "ANALYSIS", limit: 3 }),
    getArticles({ type: "NEWS", notCategory: [DEALS, RUMOURS], limit: 3 }),
    getArticles({ category: [DEALS, RUMOURS], limit: 3 }),
    getTrendingArticles(5),
    featured ? getVoteTally(featured.id) : null,
    getPicks(3),
  ]);
  const live = featured?.status === "LIVE";
  const hasAnalysis = !!(featured?.homeForm || featured?.awayForm || featured?.h2hNotes);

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
        <div className="mt-5 grid gap-2.5 min-[375px]:grid-cols-2 sm:flex">
          <Link href="/matches" className="btn-angled">
            Live scores
          </Link>
          <a
            href={YOUTUBE_URL}
            target="_blank"
            rel="noreferrer"
            className="btn-angled-outline"
          >
            Watch on YouTube
          </a>
        </div>
      </section>

      <AdSlot code="AD_HOME_TOP" className="mb-10" />

      {featured && tally && (
        <section className="mb-12">
          <SectionTitle>{live ? "Live now" : "Next big match"}</SectionTitle>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className={`card relative p-4 pt-5 sm:p-6 lg:col-span-2 ${live ? "live-border" : ""}`}>
              <div className="mb-5 flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-muted">{featured.competition?.name ?? "Football"}</span>
                {!live && <Countdown target={featured.kickoffAt.toString()} />}
              </div>
              <Scoreboard match={featured} showScore={live} />
              {/* On a phone: the main button across, the other two side by side under it. */}
              <div className="mt-6 grid gap-2.5 min-[375px]:grid-cols-2 sm:flex sm:justify-center">
                <Link href={`/match/${featured.slug}`} className="btn-angled min-[375px]:col-span-2">
                  Open the match <ArrowRight size={15} />
                </Link>
                {hasAnalysis && (
                  <Link href={`/match/${featured.slug}#analysis`} className="btn-angled-outline">
                    Read analysis
                  </Link>
                )}
                <a
                  href="https://stake.com/?c=bo4ixMU7"
                  target="_blank"
                  rel="noopener sponsored"
                  className={`btn-angled btn-stake ${hasAnalysis ? "" : "min-[375px]:col-span-2"}`}
                >
                  Bet on Stake ↗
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

      {picks.length > 0 && (
        <section className="mb-12">
          <SectionTitle>Predictions: low and high risk</SectionTitle>
          <PickCards picks={picks} />
        </section>
      )}

      <ArticleSection title="News" href="/news" articles={news} />

      <ArticleSection title="Transfers and rumours" href="/transfers" articles={transfers} />

      {upcoming.length > 0 && (
        <section className="mb-12">
          <SectionTitle href="/matches">Upcoming matches</SectionTitle>
          <MatchGrid matches={upcoming} />
        </section>
      )}

      {results.length > 0 && (
        <section className="mb-12">
          <SectionTitle href="/results">Latest results</SectionTitle>
          <MatchGrid matches={results} />
        </section>
      )}

      <AdSlot code="AD_HOME_MIDDLE" className="mb-12" />

      <ArticleSection title="Analysis" href="/analysis" articles={analysis} />

      <div className="grid items-start gap-8 lg:grid-cols-2">
        {trending.length > 0 && (
          <section>
            <SectionTitle>Most read</SectionTitle>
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
        <StakeBanner />
      </div>

      <AdSlot code="AD_HOME_SIDEBAR" className="mt-10" />

      <Headlines limit={5} className="mt-12" />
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
      <SectionTitle href={href}>{title}</SectionTitle>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <ArticleCard key={a.id} article={{ ...a, publishAt: a.publishAt?.toString() }} />
        ))}
      </div>
    </section>
  );
}
