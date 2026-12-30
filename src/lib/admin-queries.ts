import { db } from "@/lib/db";
import {
  users,
  votes,
  articles,
  matches,
  adSlots,
  affiliateCampaigns,
  auditLogs,
  comments,
  reports,
} from "@/lib/db/schema";
import { and, sql, desc, gte, eq, isNotNull } from "drizzle-orm";

const count = sql<number>`count(*)::int`;

export async function getDashboardStats() {
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);
  const [[u], [newUsers], [v], [ads], [partners], [pending], [open], [latest], [a], [m], [guesses]] = await Promise.all([
    db.select({ n: count }).from(users).where(eq(users.role, "USER")),
    db.select({ n: count }).from(users).where(and(eq(users.role, "USER"), gte(users.createdAt, weekAgo))),
    db.select({ n: count }).from(votes),
    db
      .select({
        views: sql<number>`coalesce(sum(${adSlots.impressions}),0)::int`,
        clicks: sql<number>`coalesce(sum(${adSlots.clicks}),0)::int`,
      })
      .from(adSlots),
    db.select({ clicks: sql<number>`coalesce(sum(${affiliateCampaigns.clicks}),0)::int` }).from(affiliateCampaigns),
    db.select({ n: count }).from(comments).where(eq(comments.status, "PENDING")),
    db.select({ n: count }).from(reports).where(eq(reports.status, "OPEN")),
    db
      .select({ at: articles.publishAt })
      .from(articles)
      .where(and(eq(articles.status, "PUBLISHED"), isNotNull(articles.publishAt)))
      .orderBy(desc(articles.publishAt))
      .limit(1),
    db.select({ n: count }).from(articles),
    db.select({ n: count }).from(matches),
    db
      .select({
        correct: sql<number>`coalesce(sum(${users.correctPredictions}),0)::int`,
        total: sql<number>`coalesce(sum(${users.totalPredictions}),0)::int`,
      })
      .from(users),
  ]);

  return {
    articles: a.n,
    matches: m.n,
    accuracy: guesses.total > 0 ? Math.round((guesses.correct / guesses.total) * 100) : null,
    members: u.n,
    newMembers: newUsers.n,
    votes: v.n,
    adViews: ads.views,
    adClicks: ads.clicks,
    partnerClicks: partners.clicks,
    pendingComments: pending.n,
    openReports: open.n,
    daysSinceArticle: latest?.at ? Math.floor((Date.now() - latest.at.getTime()) / 86_400_000) : null,
  };
}

export async function getMostViewedArticles(limit = 5) {
  return db.select().from(articles).orderBy(desc(articles.viewCount)).limit(limit);
}

export async function getMostPredictedMatches(limit = 5) {
  return db
    .select({
      matchId: votes.matchId,
      voteCount: sql<number>`count(*)::int`,
    })
    .from(votes)
    .groupBy(votes.matchId)
    .orderBy(desc(sql`count(*)`))
    .limit(limit);
}

export async function getRecentAuditLogs(limit = 20) {
  return db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(limit);
}

export async function getPendingComments() {
  return db.query.comments.findMany({
    where: eq(comments.status, "PENDING"),
    orderBy: [desc(comments.createdAt)],
    limit: 50,
  });
}

export async function getMatchOptions() {
  const rows = await db.query.matches.findMany({
    with: { homeTeam: true, awayTeam: true },
    orderBy: [desc(matches.kickoffAt)],
    limit: 100,
  });
  return rows.map((m) => ({
    id: m.id,
    label: `${m.homeTeam.name} vs ${m.awayTeam.name} — ${new Date(m.kickoffAt).toLocaleDateString("en-GB")}`,
  }));
}

export async function getOpenReports() {
  return db.query.reports.findMany({
    where: eq(reports.status, "OPEN"),
    orderBy: [desc(reports.createdAt)],
    limit: 50,
  });
}
