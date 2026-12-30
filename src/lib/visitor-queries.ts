import "server-only";
import { db } from "@/lib/db";
import type { PgColumn } from "drizzle-orm/pg-core";
import { pageVisits, users } from "@/lib/db/schema";
import { and, desc, eq, gte, isNotNull, sql } from "drizzle-orm";

const TZ = "Asia/Tbilisi";
const uniques = sql<number>`count(distinct ${pageVisits.visitorKey})::int`;
const views = sql<number>`count(*)::int`;
const since = (days: number) => new Date(Date.now() - days * 86_400_000);

function top(column: PgColumn, limit: number) {
  return db
    .select({ label: sql<string | null>`${column}`, visitors: uniques, views })
    .from(pageVisits)
    .where(gte(pageVisits.createdAt, since(30)))
    .groupBy(column)
    .orderBy(desc(uniques), desc(views))
    .limit(limit);
}

/** One source per visitor: later in-site page views have none, and must not add the same person to "direct". */
async function topSources(limit: number) {
  const perVisitor = db
    .select({
      source: sql<string | null>`(array_agg(${pageVisits.source} order by ${pageVisits.createdAt}) filter (where ${pageVisits.source} is not null))[1]`.as("first_source"),
      n: views.as("n"),
    })
    .from(pageVisits)
    .where(gte(pageVisits.createdAt, since(30)))
    .groupBy(pageVisits.visitorKey)
    .as("per_visitor");
  return db
    .select({ label: perVisitor.source, visitors: sql<number>`count(*)::int`, views: sql<number>`sum(${perVisitor.n})::int` })
    .from(perVisitor)
    .groupBy(perVisitor.source)
    .orderBy(desc(sql`count(*)`))
    .limit(limit);
}

export async function getVisitorStats() {
  const localDay = sql<string>`to_char(${pageVisits.createdAt} at time zone ${sql.raw(`'${TZ}'`)}, 'YYYY-MM-DD')`;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());

  const [[online], byDay, pages, sources, countries, devices, people] = await Promise.all([
    db.select({ n: uniques }).from(pageVisits).where(gte(pageVisits.createdAt, since(5 / 1440))),
    db
      .select({ day: localDay, visitors: uniques, views })
      .from(pageVisits)
      .where(gte(pageVisits.createdAt, since(31)))
      .groupBy(localDay),
    top(pageVisits.path, 10),
    topSources(8),
    top(pageVisits.country, 8),
    top(pageVisits.device, 3),
    db
      .select({
        id: users.id,
        name: users.name,
        username: users.username,
        telegram: users.telegramUsername,
        lastSeen: sql<string>`max(${pageVisits.createdAt})`,
        views,
      })
      .from(pageVisits)
      .innerJoin(users, eq(users.id, pageVisits.userId))
      .where(and(isNotNull(pageVisits.userId), gte(pageVisits.createdAt, since(30))))
      .groupBy(users.id)
      .orderBy(desc(sql`max(${pageVisits.createdAt})`))
      .limit(50),
  ]);

  const found = new Map(byDay.map((d) => [d.day, d]));
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() - (29 - i));
    const day = d.toISOString().slice(0, 10);
    return found.get(day) ?? { day, visitors: 0, views: 0 };
  });

  return { online: online.n, days, pages, sources, countries, devices, people };
}
