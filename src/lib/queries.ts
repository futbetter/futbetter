import { cache } from "react";
import { db } from "@/lib/db";
import {
  matches,
  articles,
  teams,
  competitions,
  users,
  watchProviders,
  predictionOutcomes,
  pages,
  feedMatches,
} from "@/lib/db/schema";
import { eq, desc, asc, and, gt, gte, lt, ne, sql, or, inArray, notInArray, ilike } from "drizzle-orm";
import { shouldCount } from "@/lib/counting";
import { getForecasts } from "@/lib/feed/details";
import { allTips, choosePicks } from "@/lib/tips";
import { DEFAULT_PAGES } from "@/lib/default-pages";
import { MATCH_WINDOW_MS } from "@/lib/utils";
import { BIG_CLUBS, competitionRank, LEAGUES } from "@/lib/feed/config";

/** Still to come or being played now; old matches nobody closed are left out. */
const isCurrent = () =>
  and(
    or(eq(matches.status, "SCHEDULED"), eq(matches.status, "LIVE")),
    gte(matches.kickoffAt, new Date(Date.now() - MATCH_WINDOW_MS))
  );

export async function getFeaturedMatch() {
  const [match] = await db.query.matches.findMany({
    where: and(eq(matches.featured, true), isCurrent()),
    with: {
      homeTeam: true,
      awayTeam: true,
      competition: true,
      events: { orderBy: (events, { desc: d }) => [d(events.createdAt)] },
    },
    orderBy: [asc(matches.kickoffAt)],
    limit: 1,
  });
  if (match) return match;

  // otherwise the biggest match being played, or the biggest of the next day with football
  const soon = await db.query.matches.findMany({
    where: isCurrent(),
    with: {
      homeTeam: true,
      awayTeam: true,
      competition: true,
      events: { orderBy: (events, { desc: d }) => [d(events.createdAt)] },
    },
    orderBy: [asc(matches.kickoffAt)],
    limit: 60,
  });
  if (!soon.length) return null;
  const until = soon[0].kickoffAt.getTime() + 18 * 60 * 60 * 1000;
  const size = (m: (typeof soon)[number]) => Number(BIG_CLUBS.has(m.homeTeam.slug)) + Number(BIG_CLUBS.has(m.awayTeam.slug));
  return soon.filter((m) => m.kickoffAt.getTime() <= until).sort((a, b) => Number(b.status === "LIVE") - Number(a.status === "LIVE") || size(b) - size(a))[0];
}

/** The biggest matches of the next day with football, live ones first. One page can ask for them more than once. */
export const getTopMatches = cache(async (limit: number) => {
  const soon = await db.query.matches.findMany({
    where: isCurrent(),
    with: { homeTeam: true, awayTeam: true, competition: true },
    orderBy: [asc(matches.kickoffAt), asc(matches.slug)],
    limit: 120,
  });
  if (!soon.length) return [];
  const until = soon[0].kickoffAt.getTime() + 18 * 60 * 60 * 1000;
  const size = (m: (typeof soon)[number]) => Number(BIG_CLUBS.has(m.homeTeam.slug)) + Number(BIG_CLUBS.has(m.awayTeam.slug));
  return soon
    .filter((m) => m.kickoffAt.getTime() <= until)
    .sort((a, b) => size(b) - size(a) || competitionRank(a.competition?.slug) - competitionRank(b.competition?.slug))
    .slice(0, limit)
    .sort((a, b) => Number(b.status === "LIVE") - Number(a.status === "LIVE") || a.kickoffAt.getTime() - b.kickoffAt.getTime());
});

export async function getUpcomingMatches(limit = 8, excludeId?: string) {
  return db.query.matches.findMany({
    where: and(isCurrent(), excludeId ? ne(matches.id, excludeId) : undefined),
    with: {
      homeTeam: true,
      awayTeam: true,
      competition: true,
      events: { orderBy: (events, { desc: d }) => [d(events.createdAt)], limit: 1 },
    },
    orderBy: [asc(matches.kickoffAt)],
    limit,
  });
}

export async function getRecentResults(limit = 8) {
  return db.query.matches.findMany({
    where: eq(matches.status, "FINISHED"),
    with: {
      homeTeam: true,
      awayTeam: true,
      competition: true,
      events: { orderBy: (events, { desc: d }) => [d(events.createdAt)], limit: 1 },
    },
    orderBy: [desc(matches.kickoffAt)],
    limit,
  });
}

export async function getAllMatches() {
  return db.query.matches.findMany({
    with: {
      homeTeam: true,
      awayTeam: true,
      competition: true,
      events: { orderBy: (events, { desc: d }) => [d(events.createdAt)], limit: 1 },
    },
    orderBy: [asc(matches.kickoffAt)],
  });
}

export async function getMatchBySlug(slug: string) {
  return db.query.matches.findFirst({
    where: eq(matches.slug, slug),
    with: {
      homeTeam: true,
      awayTeam: true,
      competition: true,
      watchProviders: true,
      events: { orderBy: (events, { desc: d }) => [d(events.createdAt)] },
    },
  });
}

export async function getWatchProviders(matchId: string) {
  return db
    .select()
    .from(watchProviders)
    .where(and(eq(watchProviders.matchId, matchId), eq(watchProviders.status, "active")));
}

export async function getRelatedArticlesForMatch(matchId: string, limit = 3) {
  return db.query.articles.findMany({
    where: and(eq(articles.relatedMatchId, matchId), eq(articles.status, "PUBLISHED")),
    orderBy: [desc(articles.publishAt)],
    limit,
  });
}

export async function getArticles(opts: {
  type?: "NEWS" | "ANALYSIS";
  category?: string | string[];
  notCategory?: string[];
  limit?: number;
  offset?: number;
  onlyPublished?: boolean;
}) {
  const { type, category, notCategory, limit = 12, offset = 0, onlyPublished = true } = opts;
  const conditions = [];
  if (type) conditions.push(eq(articles.type, type));
  if (category) conditions.push(inArray(articles.category, [category].flat()));
  if (notCategory) conditions.push(notInArray(articles.category, notCategory));
  if (onlyPublished) conditions.push(eq(articles.status, "PUBLISHED"));

  return db.query.articles.findMany({
    where: conditions.length ? and(...conditions) : undefined,
    orderBy: [desc(articles.publishAt), desc(articles.createdAt)],
    limit,
    offset,
    with: { author: true },
  });
}

/** Low-risk and high-risk picks on the next matches of the top leagues. */
export async function getPicks(each = 3) {
  const top = LEAGUES.slice(0, 6).map((l) => l.local);
  const list = await db.query.matches.findMany({
    where: and(
      eq(matches.status, "SCHEDULED"),
      gt(matches.kickoffAt, new Date()),
      lt(matches.kickoffAt, new Date(Date.now() + 8 * 24 * 60 * 60 * 1000)),
      inArray(matches.competitionId, db.select({ id: competitions.id }).from(competitions).where(inArray(competitions.slug, top)))
    ),
    with: { homeTeam: true, awayTeam: true, competition: true },
    orderBy: [asc(matches.kickoffAt), asc(matches.slug)],
    limit: 80,
  });
  const forecasts = await getForecasts(list.map((m) => m.id));
  const known = list.flatMap((match) => {
    const f = forecasts.get(match.id);
    // A pick changed by hand in the admin no longer fits these percentages.
    const winner = f && (["HOME", "DRAW", "AWAY"] as const)[f.chances.indexOf(Math.max(...f.chances))];
    return f && winner === match.predictionWinner ? [{ match, tips: allTips(f, match.homeTeam.name, match.awayTeam.name) }] : [];
  });
  if (!known.length) return [];
  // The next day with football, or more days when that is only a few matches.
  const until = known[0].match.kickoffAt.getTime() + 24 * 60 * 60 * 1000;
  const next = known.filter((k) => k.match.kickoffAt.getTime() <= until);
  return choosePicks(next.length >= 2 * each ? next : known.slice(0, 2 * each + 4), each);
}

/** Articles about any of these teams, newest first. */
export async function getTeamNews(names: string[], limit = 4) {
  return db.query.articles.findMany({
    where: and(
      eq(articles.status, "PUBLISHED"),
      or(...names.flatMap((n) => [sql`${articles.tags} @> ${JSON.stringify([n])}::jsonb`, ilike(articles.title, `%${n}%`)]))
    ),
    orderBy: [desc(articles.publishAt), desc(articles.createdAt)],
    limit,
  });
}

export async function getArticleBySlug(slug: string) {
  return db.query.articles.findFirst({
    where: eq(articles.slug, slug),
    with: {
      author: true,
      relatedMatch: { with: { homeTeam: true, awayTeam: true } },
      relatedTeam: true,
      relatedCompetition: true,
    },
  });
}

export async function incrementArticleView(articleId: string) {
  if (!(await shouldCount())) return;
  await db
    .update(articles)
    .set({ viewCount: sql`${articles.viewCount} + 1` })
    .where(eq(articles.id, articleId));
}

export async function getTrendingArticles(limit = 5) {
  return db.query.articles.findMany({
    where: eq(articles.status, "PUBLISHED"),
    orderBy: [desc(articles.viewCount)],
    limit,
  });
}

export async function getTeams() {
  return db.select().from(teams).orderBy(asc(teams.name));
}

export async function getTeamBySlug(slug: string) {
  return db.query.teams.findFirst({
    where: eq(teams.slug, slug),
    with: { competition: true },
  });
}

export async function getCompetitions() {
  return db.select().from(competitions).orderBy(asc(competitions.name));
}

export async function getCompetitionBySlug(slug: string) {
  return db.query.competitions.findFirst({ where: eq(competitions.slug, slug) });
}

export async function getMatchesForTeam(teamId: string) {
  return db.query.matches.findMany({
    where: or(eq(matches.homeTeamId, teamId), eq(matches.awayTeamId, teamId)),
    with: {
      homeTeam: true,
      awayTeam: true,
      competition: true,
      events: { orderBy: (events, { desc: d }) => [d(events.createdAt)], limit: 1 },
    },
    orderBy: [desc(matches.kickoffAt)],
    limit: 20,
  });
}

export async function getMatchesForCompetition(competitionId: string) {
  return db.query.matches.findMany({
    where: eq(matches.competitionId, competitionId),
    with: {
      homeTeam: true,
      awayTeam: true,
      competition: true,
      events: { orderBy: (events, { desc: d }) => [d(events.createdAt)], limit: 1 },
    },
    orderBy: [asc(matches.kickoffAt)],
  });
}

export async function getUserByUsername(username: string) {
  return db.query.users.findFirst({ where: eq(users.username, username) });
}

export async function getUserPredictionHistory(userId: string, limit = 30) {
  return db.query.predictionOutcomes.findMany({
    where: eq(predictionOutcomes.userId, userId),
    orderBy: [desc(predictionOutcomes.evaluatedAt)],
    limit,
    with: {
      match: { with: { homeTeam: true, awayTeam: true } },
    },
  });
}

export async function getLeaderboard(limit = 20) {
  return db
    .select()
    .from(users)
    .where(gte(users.totalPredictions, 5))
    .orderBy(
      desc(
        sql<number>`case when ${users.totalPredictions} > 0 then (${users.correctPredictions}::float / ${users.totalPredictions}) else 0 end`
      )
    )
    .limit(limit);
}

export async function getStreakLeaderboard(limit = 20) {
  return db.select().from(users).where(gt(users.bestStreak, 0)).orderBy(desc(users.bestStreak)).limit(limit);
}

export async function getPageBySlug(slug: string) {
  try {
    const [row] = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
    if (row) return row;
  } catch (e) {
    console.error(`[pages] failed to load "${slug}" from DB:`, e);
  }
  const fallback = DEFAULT_PAGES.find((p) => p.slug === slug);
  if (!fallback) return null;
  return { id: slug, updatedAt: new Date(), ...fallback };
}

export async function getAllPages() {
  return db.select().from(pages).orderBy(asc(pages.title));
}

/** Every match that kicks off in [from, to), for the live scores page. */
export async function getMatchesBetween(from: Date, to: Date) {
  return db.query.matches.findMany({
    where: and(gte(matches.kickoffAt, from), lt(matches.kickoffAt, to)),
    with: { homeTeam: true, awayTeam: true, competition: true },
    orderBy: [asc(matches.kickoffAt), asc(matches.id)],
  });
}

/** "63'" or "Half time" for matches being played. Empty until the score feed is set up. */
export async function getLiveMinutes(): Promise<Map<string, string>> {
  try {
    const rows = await db
      .select({ id: feedMatches.matchId, minute: feedMatches.minute })
      .from(feedMatches)
      .innerJoin(matches, eq(matches.id, feedMatches.matchId))
      .where(eq(matches.status, "LIVE"));
    return new Map(rows.flatMap((r) => (r.minute ? [[r.id, r.minute] as const] : [])));
  } catch {
    return new Map();
  }
}
