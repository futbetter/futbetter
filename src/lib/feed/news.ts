import { and, asc, eq, gte, inArray, isNull, lte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { articles, competitions, feedMatches, matches } from "@/lib/db/schema";
import { matchCover } from "@/lib/photos";
import { BIG_CLUBS, LEAGUES } from "./config";

const HOUR = 3_600_000;
const day = (d: Date) => d.toISOString().slice(0, 10);
const longDay = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const time = (d: Date) => d.toISOString().slice(11, 16);

async function load(from: Date, to: Date) {
  return db.query.matches.findMany({
    where: and(gte(matches.kickoffAt, from), lte(matches.kickoffAt, to), inArray(matches.id, db.select({ id: feedMatches.matchId }).from(feedMatches))),
    with: { homeTeam: true, awayTeam: true, competition: true, events: true },
    orderBy: [asc(matches.kickoffAt), asc(matches.slug)],
  });
}
type Match = Awaited<ReturnType<typeof load>>[number];

const score = (m: Match) => `${m.homeTeam.name} ${m.homeScore}-${m.awayScore} ${m.awayTeam.name}`;
const isBig = (m: Match) => BIG_CLUBS.has(m.homeTeam.slug) || BIG_CLUBS.has(m.awayTeam.slug);

/** Goals and red cards in words. Only facts from the feed: nothing is guessed. */
function story(m: Match) {
  const events = [...m.events].sort((a, b) => (a.minute ?? 0) - (b.minute ?? 0));
  const goals = events.filter((e) => e.type === "GOAL" || e.type === "PENALTY_GOAL" || e.type === "OWN_GOAL");
  const reds = events.filter((e) => e.type === "RED_CARD");
  const team = (e: (typeof events)[number]) => (e.team === "HOME" ? m.homeTeam.name : m.awayTeam.name);
  const lines = goals.map((e) => {
    const how = e.type === "PENALTY_GOAL" ? " (penalty)" : e.type === "OWN_GOAL" ? " (own goal)" : "";
    return `- **${e.minute}'** ${e.scorerName ?? "Goal"}${how}, ${team(e)}. ${e.homeScoreAfter}-${e.awayScoreAfter}`;
  });
  return {
    goals: lines,
    reds: reds.map((e) => `- **${e.minute}'** Red card: ${e.scorerName ?? "player"}, ${team(e)}`),
    complete: goals.length === (m.homeScore ?? 0) + (m.awayScore ?? 0),
  };
}

function report(m: Match) {
  const h = m.homeScore!;
  const a = m.awayScore!;
  const [winner, loser] = h > a ? [m.homeTeam.name, m.awayTeam.name] : [m.awayTeam.name, m.homeTeam.name];
  const s = story(m);
  const title =
    h === a
      ? `${m.homeTeam.name} and ${m.awayTeam.name} draw ${h}-${a}`
      : `${winner} beat ${loser} ${Math.max(h, a)}-${Math.min(h, a)}${h < a ? " away from home" : ""}`;
  const right = m.predictionWinner && (h > a ? "HOME" : h < a ? "AWAY" : "DRAW") === m.predictionWinner;
  return {
    title,
    subtitle: `${m.competition?.name ?? "Football"}, ${longDay(m.kickoffAt)}${m.venue ? `, ${m.venue}` : ""}.`,
    body: [
      `Full time: **${score(m)}**.`,
      s.complete && s.goals.length ? `## Goals\n\n${s.goals.join("\n")}` : h + a === 0 ? "There were no goals." : "",
      s.reds.length ? `## Red cards\n\n${s.reds.join("\n")}` : "",
      m.predictionWinner
        ? `## Our prediction\n\nWe ${right ? "got this one right" : "got this one wrong"}: our pick was ${m.predictionWinner === "DRAW" ? "a draw" : m.predictionWinner === "HOME" ? m.homeTeam.name : m.awayTeam.name}${m.predictionConfidence ? ` (${m.predictionConfidence}%)` : ""}.`
        : "",
      `[See the match page](/match/${m.slug})`,
      "*Written automatically from match data. Source: [SportScore](https://sportscore.com/)*",
    ]
      .filter(Boolean)
      .join("\n\n"),
  };
}

function preview(name: string, date: Date, list: Match[]) {
  const pick = (m: Match) =>
    !m.predictionWinner
      ? ""
      : ` Our pick: ${m.predictionWinner === "DRAW" ? "draw" : m.predictionWinner === "HOME" ? m.homeTeam.name : m.awayTeam.name}${m.predictionConfidence ? `, ${m.predictionConfidence}%` : ""}.`;
  const star = list.find(isBig) ?? list[0];
  return {
    title: `${name} today: ${star.homeTeam.name} v ${star.awayTeam.name}${list.length > 1 ? ` and ${list.length - 1} more` : ""}`,
    subtitle: `Kick-off times and our predictions for ${longDay(date)}.`,
    body: [
      "All times are GMT.",
      list.map((m) => `- **${time(m.kickoffAt)}** [${m.homeTeam.name} v ${m.awayTeam.name}](/match/${m.slug}).${pick(m)}`).join("\n"),
      "Vote for who you think will win on each match page, and follow the scores on [Live scores](/matches).",
      "*Written automatically from match data. Source: [SportScore](https://sportscore.com/). The predictions come from our simple model, which does not know about injuries.*",
    ].join("\n\n"),
  };
}

/**
 * Match reports of big clubs and a "today" article for the main leagues,
 * written from the feed. Each is published once, so changes made in the admin stay.
 */
export async function writeNews(now = new Date()) {
  const list = await load(new Date(now.getTime() - 30 * HOUR), new Date(now.getTime() + 24 * HOUR));
  type New = typeof articles.$inferInsert;
  const fresh: New[] = [];
  const base = { type: "NEWS" as const, status: "PUBLISHED" as const };

  for (const m of list) {
    if (m.status !== "FINISHED" || m.homeScore === null || m.awayScore === null || !isBig(m)) continue;
    const s = story(m);
    const ended = new Date(m.kickoffAt.getTime() + 2 * HOUR);
    // Goals can arrive a little after the final score. After three hours we publish without them.
    if (!s.complete && now.getTime() - ended.getTime() < HOUR) continue;
    const r = report(m);
    fresh.push({
      ...base,
      slug: `report-${m.slug}`,
      title: r.title,
      subtitle: r.subtitle,
      seoDescription: r.subtitle,
      contentMarkdown: r.body,
      category: m.competition?.name ?? "Football",
      tags: [m.homeTeam.name, m.awayTeam.name, "Match report"],
      publishAt: ended < now ? ended : now,
      relatedMatchId: m.id,
      coverImage: matchCover(m.homeTeam.slug),
    });
  }

  for (const league of LEAGUES.slice(0, 6)) {
    const today = list.filter((m) => m.competition?.slug === league.local && m.status === "SCHEDULED" && day(m.kickoffAt) === day(now) && m.kickoffAt > now);
    if (!today.length) continue;
    const p = preview(league.name, now, today);
    fresh.push({
      ...base,
      slug: `today-${league.local}-${day(now)}`,
      title: p.title,
      subtitle: p.subtitle,
      seoDescription: p.subtitle,
      contentMarkdown: p.body,
      category: league.name,
      tags: [league.name, "Predictions"],
      publishAt: now,
      relatedMatchId: (today.find(isBig) ?? today[0]).id,
      coverImage: matchCover((today.find(isBig) ?? today[0]).homeTeam.slug),
      relatedCompetitionId: (await db.select({ id: competitions.id }).from(competitions).where(eq(competitions.slug, league.local)))[0]?.id,
    });
  }

  if (!fresh.length) return 0;
  const added = await db.insert(articles).values(fresh).onConflictDoUpdate({
    target: articles.slug,
    set: { coverImage: sql`excluded.cover_image` }, // only fills in a missing photo, the text stays as it is
    setWhere: isNull(articles.coverImage),
  }).returning({ id: articles.id });
  return added.length;
}
