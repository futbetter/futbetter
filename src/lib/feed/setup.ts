import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { articles, feedDetails, feedMatches, matches, teams } from "@/lib/db/schema";
import { PREPARED_NEWS } from "@/content/news";
import { PREDICTIONS } from "@/content/predictions";
import { toSlug } from "@/lib/utils";

/** Same tables as drizzle/0002 to 0004, safe to run more than once. Only adds; never changes existing tables. */
const TABLES = [
  `create table if not exists page_visits (
    id text primary key default gen_random_uuid() not null,
    visitor_key text not null,
    user_id text references users(id) on delete set null,
    path text not null, source text, country text,
    device text default 'desktop' not null,
    created_at timestamptz default now() not null)`,
  `create index if not exists page_visits_created_idx on page_visits (created_at)`,
  `create index if not exists page_visits_user_idx on page_visits (user_id, created_at)`,
  `create table if not exists feed_links (
    kind text not null, external_id text not null, local_id text not null,
    constraint feed_links_kind_external_id_pk primary key (kind, external_id))`,
  `create table if not exists feed_matches (
    external_id text primary key not null,
    match_id text not null constraint feed_matches_match_id_unique unique references matches(id) on delete cascade,
    minute text, details_at timestamptz)`,
  `create table if not exists feed_state (key text primary key not null, ran_at timestamptz not null)`,
  `create table if not exists feed_details (key text primary key not null, data jsonb not null, updated_at timestamptz default now() not null)`,
];

export async function createTables() {
  for (const statement of TABLES) await db.execute(sql.raw(statement));
}

export async function isSetUp() {
  try {
    await db.select({ key: feedDetails.key }).from(feedDetails).limit(1); // the newest table
    return true;
  } catch {
    return false;
  }
}

async function savePredictions() {
  for (const p of PREDICTIONS) {
    const [home, draw, away] = p.chances;
    await db
      .update(matches)
      .set({
        predictionWinner: p.winner,
        predictionConfidence: Math.max(...p.chances),
        predictionReasoning: `${p.why} Home win ${home}%, draw ${draw}%, away win ${away}%.`,
        predictionKeyFactors: p.facts,
      })
      .where(and(eq(matches.slug, p.match), eq(matches.status, "SCHEDULED")));
  }
}

/** Publishes the articles and predictions from src/content that aren't on the site yet. */
export async function publishContent() {
  await savePredictions();
  await publishArticles();
  // The first version's invented articles are taken off the site. They stay in the admin as drafts.
  await db.update(articles).set({ status: "DRAFT" }).where(and(inArray(articles.slug, SAMPLE_ARTICLES), eq(articles.status, "PUBLISHED")));
}

async function publishArticles() {
  for (const a of PREPARED_NEWS) {
    let relatedMatchId: string | null = null;
    if (a.match) {
      const ids = await db.select({ id: teams.id, slug: teams.slug }).from(teams).where(inArray(teams.slug, [a.match.home, a.match.away]));
      const home = ids.find((t) => t.slug === a.match!.home)?.id;
      const away = ids.find((t) => t.slug === a.match!.away)?.id;
      if (home && away) {
        const [m] = await db
          .select({ id: matches.id })
          .from(matches)
          .innerJoin(feedMatches, eq(feedMatches.matchId, matches.id))
          .where(and(eq(matches.homeTeamId, home), eq(matches.awayTeamId, away)))
          .limit(1);
        relatedMatchId = m?.id ?? null;
      }
    }
    await db
      .insert(articles)
      .values({
        slug: a.slug,
        type: a.type ?? "NEWS",
        title: a.title,
        subtitle: a.subtitle,
        category: a.category,
        contentMarkdown: a.body,
        coverImage: a.cover,
        tags: a.tags,
        status: "PUBLISHED",
        publishAt: new Date(a.publishAt),
        seoDescription: a.subtitle,
        relatedMatchId,
        showPredictionBox: relatedMatchId !== null,
      })
      // The text stays as it is once it is out. A better picture replaces ours, but not one chosen in the admin.
      .onConflictDoUpdate({
        target: articles.slug,
        set: { coverImage: a.cover },
        setWhere: sql`${articles.coverImage} ~ '^/(photos|news|players)/' and ${articles.coverImage} <> ${a.cover}`,
      });
  }
}

const SAMPLE_ARTICLES = [
  "Real Madrid confirm fitness boost ahead of El Clásico",
  "Premier League transfer roundup: latest rumours and confirmed deals",
  "Arsenal vs Chelsea: Tactical breakdown and FutBetter prediction",
].map(toSlug);

/** Matches typed in by hand (not from the feed) that kicked off before the site used real data, and the seed's articles. */
export async function findSamples() {
  const [oldMatches, oldArticles] = await Promise.all([
    db.query.matches.findMany({
      where: and(
        notInArray(matches.id, db.select({ id: feedMatches.matchId }).from(feedMatches)),
        sql`${matches.createdAt} < '2026-12-30'`
      ),
      with: { homeTeam: true, awayTeam: true },
    }),
    db.select({ id: articles.id, title: articles.title }).from(articles).where(inArray(articles.slug, SAMPLE_ARTICLES)),
  ]);
  return { matches: oldMatches, articles: oldArticles };
}

export async function deleteSamples(matchIds: string[], articleIds: string[]) {
  // Only what is still a sample now, whatever the form sent.
  const now = await findSamples();
  const m = now.matches.map((x) => x.id).filter((id) => matchIds.includes(id));
  const a = now.articles.map((x) => x.id).filter((id) => articleIds.includes(id));
  await db.transaction(async (tx) => {
    if (m.length) await tx.update(articles).set({ relatedMatchId: null, showPredictionBox: false }).where(inArray(articles.relatedMatchId, m));
    if (a.length) await tx.delete(articles).where(inArray(articles.id, a));
    if (m.length) await tx.delete(matches).where(inArray(matches.id, m));
  });
  return { matches: m.length, articles: a.length };
}
