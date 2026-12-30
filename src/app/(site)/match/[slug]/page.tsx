import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin, ShieldAlert, Users2 } from "lucide-react";
import {
  getMatchBySlug,
  getWatchProviders,
  getLiveMinutes,
  getRelatedArticlesForMatch,
  getTeamNews,
} from "@/lib/queries";
import { getVoteTally } from "@/lib/actions/votes";
import { TeamBadge } from "@/components/TeamBadge";
import { VoteWidget } from "@/components/VoteWidget";
import { PredictionBox } from "@/components/PredictionBox";
import { Countdown } from "@/components/Countdown";
import { LiveScore } from "@/components/LiveScore";
import { LiveRefresher } from "@/components/LiveRefresher";
import { ShareButtons } from "@/components/ShareButtons";
import { ArticleCard } from "@/components/ArticleCard";
import { PhotoCredit } from "@/components/PhotoCredit";
import { LeagueTable } from "@/components/LeagueTable";
import { Lineups, MatchStats, Timeline } from "@/components/MatchDetails";
import { TipList } from "@/components/Tips";
import { matchTips } from "@/lib/tips";
import { matchStory, tableStory } from "@/lib/analysis";
import { findRow, getLeague, getForecast, getMatchDetails } from "@/lib/feed/details";
import { groundPhoto } from "@/lib/photos";
import { shareTags } from "@/lib/share";
import { AdSlot } from "@/components/AdSlot";
import { KickoffTime } from "@/components/KickoffTime";
import { isAwaitingResult, isKickedOff, isVotingLocked } from "@/lib/utils";

const EVENT_ICON: Record<string, string> = {
  GOAL: "⚽",
  PENALTY_GOAL: "⚽",
  OWN_GOAL: "⚽ (OG)",
  RED_CARD: "🟥",
  VAR: "📺",
};

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://futbetter.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const match = await getMatchBySlug(slug);
  if (!match) return {};

  const title = `${match.homeTeam.name} vs ${match.awayTeam.name} — Prediction & Analysis`;
  const description = `${match.homeTeam.name} vs ${match.awayTeam.name}: FutBetter prediction, community vote, head-to-head stats and where to watch. ${match.competition?.name ?? ""}`.trim();

  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/match/${slug}` },
    ...shareTags({ title, description, path: `/match/${slug}`, image: groundPhoto(match.homeTeam.slug)?.src }),
  };
}

export default async function MatchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const match = await getMatchBySlug(slug);
  if (!match) notFound();

  const [tally, watchProviders, matchArticles, minutes, details, league, teamNews, forecast] = await Promise.all([
    getVoteTally(match.id),
    getWatchProviders(match.id),
    getRelatedArticlesForMatch(match.id),
    getLiveMinutes(),
    getMatchDetails(match.id),
    getLeague(match.competition?.slug),
    getTeamNews([match.homeTeam.name, match.awayTeam.name], 6),
    getForecast(match.id),
  ]);
  const relatedArticles = [...matchArticles, ...teamNews.filter((a) => !matchArticles.some((b) => b.id === a.id))].slice(0, 4);

  const ground = groundPhoto(match.homeTeam.slug);
  const locked = isVotingLocked(match.votingLocked, match.kickoffAt);
  const finished = match.status === "FINISHED";
  const awaiting = isAwaitingResult(match);
  const live = match.status === "LIVE" && !awaiting;
  const rows = [findRow(league, match.homeTeam.slug), findRow(league, match.awayTeam.slug)].flatMap((r) => r ?? []).sort((a, b) => a.pos - b.pos);
  const homeRow = rows.find((r) => r.slug === match.homeTeam.slug);
  const awayRow = rows.find((r) => r.slug === match.awayTeam.slug);
  const story =
    finished && details && match.homeScore !== null && match.awayScore !== null
      ? matchStory(match.homeTeam.name, match.awayTeam.name, match.homeScore, match.awayScore, details)
      : !finished && !live && homeRow && awayRow
        ? tableStory(homeRow, awayRow)
        : [];
  const outcome = !finished || match.homeScore === null || match.awayScore === null ? null : match.homeScore > match.awayScore ? "HOME" : match.homeScore < match.awayScore ? "AWAY" : "DRAW";
  const stats = (live || finished) && details?.stats.some((s) => s.home + s.away > 0) ? details.stats : null;
  const incidents = details?.incidents.length ? details.incidents : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
    startDate: new Date(match.kickoffAt).toISOString(),
    location: match.venue
      ? { "@type": "Place", name: match.venue }
      : undefined,
    competitor: [
      { "@type": "SportsTeam", name: match.homeTeam.name },
      { "@type": "SportsTeam", name: match.awayTeam.name },
    ],
    homeTeam: { "@type": "SportsTeam", name: match.homeTeam.name },
    awayTeam: { "@type": "SportsTeam", name: match.awayTeam.name },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <LiveRefresher active={live || (match.status === "SCHEDULED" && isKickedOff(match.kickoffAt) && !awaiting)} />

      <nav className="mb-4 text-xs text-muted">
        <Link href="/matches" className="hover:text-brand">Live scores</Link> /{" "}
        <span>{match.homeTeam.name} vs {match.awayTeam.name}</span>
      </nav>

      <div className={`card pitch-texture relative overflow-hidden ${live ? "live-border" : "glow-brand"}`}>
        <span className={`corner-wedge ${live ? "is-live" : ""}`} />
        <div className="p-6 pt-8">
          <div className="mb-4 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-gold">
            <span>{match.competition?.name ?? "Football"}</span>
            {awaiting ? (
              <span className="text-muted">Result not added yet</span>
            ) : (
              live ? <span className="text-live">{minutes.get(match.id) ?? "Live"}</span> : !finished && <Countdown target={match.kickoffAt.toString()} />
            )}
          </div>

          <div className="grid grid-cols-3 items-center gap-4">
            <div className="flex flex-col items-center gap-3 text-center">
              <TeamBadge name={match.homeTeam.name} logoUrl={match.homeTeam.logoUrl} color={match.homeTeam.primaryColor} size={80} />
              <Link href={`/team/${match.homeTeam.slug}`} className="font-bold transition hover:text-brand">
                {match.homeTeam.name}
              </Link>
            </div>
            <div className="text-center">
              {live || finished ? (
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
              <p className="mt-2 text-sm font-semibold"><KickoffTime date={match.kickoffAt.toISOString()} /></p>
              {match.venue && (
                <p className="mt-1 flex items-center justify-center gap-1 text-xs text-muted">
                  <MapPin size={12} /> {match.venue}
                </p>
              )}
              {details?.referee && <p className="mt-1 text-xs text-muted">Referee: {details.referee}</p>}
            </div>
            <div className="flex flex-col items-center gap-3 text-center">
              <TeamBadge name={match.awayTeam.name} logoUrl={match.awayTeam.logoUrl} color={match.awayTeam.primaryColor} size={80} />
              <Link href={`/team/${match.awayTeam.slug}`} className="font-bold transition hover:text-brand">
                {match.awayTeam.name}
              </Link>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
            <ShareButtons
              url={`${SITE_URL}/match/${slug}`}
              title={`${match.homeTeam.name} vs ${match.awayTeam.name} — FutBetter Prediction`}
            />
            <a
              href="https://stake.com/?c=bo4ixMU7"
              target="_blank"
              rel="noopener sponsored"
              className="btn-angled !bg-[#00e701] !text-black hover:!brightness-110"
            >
              Bet This Match on Stake ↗
            </a>
          </div>
        </div>
      </div>

      {!incidents && match.events && match.events.length > 0 && (
        <section className="mt-6 card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted">
            {live && <span className="live-dot" />} Match Timeline
          </h2>
          <ol className="space-y-3">
            {[...match.events]
              .sort((a, b) => b.minute - a.minute)
              .map((e) => (
                <li key={e.id} className="flex items-center gap-3 text-sm">
                  <span className="w-9 shrink-0 rounded-md bg-surface-2 py-1 text-center text-xs font-bold tabular-nums text-muted">
                    {e.minute}&apos;
                  </span>
                  <span className="text-base leading-none">{EVENT_ICON[e.type] ?? "•"}</span>
                  <span className="font-semibold">
                    {e.team === "HOME" ? match.homeTeam.name : match.awayTeam.name}
                  </span>
                  {e.scorerName && <span className="text-muted">— {e.scorerName}</span>}
                  <span className="ml-auto shrink-0 text-xs font-bold tabular-nums text-muted">
                    {e.homeScoreAfter}-{e.awayScoreAfter}
                  </span>
                </li>
              ))}
          </ol>
        </section>
      )}

      <AdSlot code="AD_MATCH_TOP" className="mt-8" />

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {(story.length > 0 || (outcome && match.predictionWinner)) && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-xl font-black">
                <span className="section-bar" /> {finished ? "Match analysis" : "Before the match"}
              </h2>
              {story.length > 0 && <p className="leading-relaxed">{story.join(" ")}</p>}
              {outcome && match.predictionWinner && (
                <p className="mt-3 text-sm text-muted">
                  Our prediction was {match.predictionWinner === "DRAW" ? "a draw" : `a ${match.predictionWinner === "HOME" ? match.homeTeam.name : match.awayTeam.name} win`}
                  {match.predictionConfidence != null && ` (${match.predictionConfidence}%)`}. We got it{" "}
                  <strong className={outcome === match.predictionWinner ? "text-brand" : "text-live"}>{outcome === match.predictionWinner ? "right" : "wrong"}</strong>.
                </p>
              )}
            </section>
          )}
          {stats && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-xl font-black">
                <span className="section-bar" /> Statistics
              </h2>
              <MatchStats stats={stats} home={match.homeTeam.name} away={match.awayTeam.name} />
            </section>
          )}
          {incidents && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-xl font-black">
                <span className="section-bar" /> {live && <span className="live-dot" />} Match timeline
              </h2>
              <Timeline incidents={incidents} halfTime={details!.halfTime} />
            </section>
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
          {details?.lineups && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-xl font-black">
                <span className="section-bar" /> {details.lineups.confirmed || finished ? "Line-ups" : "Expected line-ups"}
              </h2>
              <Lineups lineups={details.lineups} home={match.homeTeam.name} away={match.awayTeam.name} />
            </section>
          )}
          {rows.length === 2 && (
            <section>
              <div className="mb-3 flex items-center justify-between gap-4">
                <h2 className="flex items-center gap-2 text-xl font-black">
                  <span className="section-bar" /> In the table now
                </h2>
                <Link href={`/rankings?league=${match.competition!.slug}`} className="text-sm font-semibold text-brand hover:underline">
                  Full table
                </Link>
              </div>
              <LeagueTable rows={rows} />
            </section>
          )}
          {match.preview && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-xl font-black">
                <span className="section-bar" /> Match Preview
              </h2>
              <p className="text-sm leading-relaxed text-muted">{match.preview}</p>
            </section>
          )}

          {(match.homeForm || match.awayForm || match.h2hNotes) && (
            <section id="analysis">
              <h2 className="mb-3 flex items-center gap-2 text-xl font-black">
                <span className="section-bar" /> {match.h2hNotes ? "Form and head-to-head" : "Form"}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {match.homeForm && (
                  <FormCard label={match.homeTeam.name} form={match.homeForm} />
                )}
                {match.awayForm && (
                  <FormCard label={match.awayTeam.name} form={match.awayForm} />
                )}
              </div>
              {match.h2hNotes && (
                <p className="mt-4 text-sm leading-relaxed text-muted">{match.h2hNotes}</p>
              )}
            </section>
          )}

          {match.predictionFullAnalysis && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-xl font-black">
                <span className="section-bar" style={{ background: "linear-gradient(180deg, var(--gold), var(--gold-dark))" }} /> Full Analysis
              </h2>
              <div className="prose-fb">
                {match.predictionFullAnalysis.split("\n").map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          )}

          {(match.keyPlayers?.length || match.injuries?.length) && (
            <section className="grid gap-4 sm:grid-cols-2">
              {!!match.keyPlayers?.length && (
                <InfoList icon={<Users2 size={14} />} title="Key Players" items={match.keyPlayers} />
              )}
              {!!match.injuries?.length && (
                <InfoList icon={<ShieldAlert size={14} />} title="Injuries / Unavailable" items={match.injuries} />
              )}
            </section>
          )}

          <AdSlot code="AD_MATCH_BOTTOM" />

          {watchProviders.length > 0 && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-xl font-black">
                <span className="section-bar" /> Where to Watch
              </h2>
              <div className="space-y-2">
                {watchProviders.map((p) => (
                  <a
                    key={p.id}
                    href={p.url}
                    target="_blank"
                    rel="noreferrer sponsored"
                    className="card card-hover flex items-center justify-between p-3"
                  >
                    <div>
                      <p className="font-semibold">{p.providerName}</p>
                      <p className="text-xs text-muted">{p.region}{p.description ? ` — ${p.description}` : ""}</p>
                    </div>
                    <span className="text-xs font-bold text-brand">Watch →</span>
                  </a>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-muted">
                Availability may vary by region. Links point to official/authorized providers only.
              </p>
            </section>
          )}

          {relatedArticles.length > 0 && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-xl font-black">
                <span className="section-bar" /> Related News
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {relatedArticles.map((a) => (
                  <ArticleCard key={a.id} article={{ ...a, publishAt: a.publishAt?.toString() }} />
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-6">
          {(!locked || tally.total > 0) && (
            <VoteWidget matchId={match.id} homeTeam={match.homeTeam} awayTeam={match.awayTeam} initialTally={tally} locked={locked} />
          )}
          <PredictionBox
            homeTeamName={match.homeTeam.name}
            awayTeamName={match.awayTeam.name}
            tally={tally}
            predictionWinner={match.predictionWinner}
            predictionConfidence={match.predictionConfidence}
            predictionScoreHome={match.predictionScoreHome}
            predictionScoreAway={match.predictionScoreAway}
            predictionReasoning={match.predictionReasoning}
            predictionKeyFactors={match.predictionKeyFactors}
            expertName={match.expertName}
            expertWinner={match.expertWinner}
            expertConfidence={match.expertConfidence}
          >
            {forecast && (
              <TipList
                tips={matchTips(forecast, match.homeTeam.name, match.awayTeam.name)}
                score={finished && match.homeScore !== null && match.awayScore !== null ? [match.homeScore, match.awayScore] : null}
              />
            )}
          </PredictionBox>
          <AdSlot code="AD_MATCH_SIDEBAR" />
        </div>
      </div>
    </div>
  );
}

function FormCard({ label, form }: { label: string; form: string }) {
  return (
    <div className="card p-3">
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{label} — Last 5</p>
      <div className="flex gap-1.5">
        {form.split("").map((c, i) => (
          <span
            key={i}
            className={`flex h-6 w-6 items-center justify-center rounded text-[10px] font-bold ${
              c === "W" ? "bg-brand text-black" : c === "D" ? "bg-accent-draw text-black" : "bg-live text-white"
            }`}
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

function InfoList({ icon, title, items }: { icon: React.ReactNode; title: string; items: string[] }) {
  return (
    <div className="card p-3">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
        {icon} {title}
      </p>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="text-sm text-muted">{item}</li>
        ))}
      </ul>
    </div>
  );
}
