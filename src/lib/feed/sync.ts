import { createHash } from "node:crypto";
import { and, asc, eq, gte, inArray, lte, notInArray, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { competitions, feedLinks, feedMatches, feedState, matchEvents, matches, teams } from "@/lib/db/schema";
import { finishMatch } from "@/lib/results";
import { toSlug } from "@/lib/utils";
import { fetchLeagueTeams, fetchMatch, fetchTeamMatches, type FeedIncident, type FeedMatch, fetchScorers, fetchTables } from "./api";
import { saveDetails, saveForecast, saveLeague } from "./details";
import { COMPETITIONS, LEAGUES, TEAM_OVERRIDES } from "./config";
import { updateStakeBanner } from "@/lib/stake";
import { writeNews } from "./news";
import { makePredictor, MODEL_NOTE } from "./predict";
import { createTables, isSetUp, publishContent } from "./setup";
import { PREPARED_NEWS } from "@/content/news";
import { PREDICTIONS } from "@/content/predictions";
import LOCAL_LOGOS from "./logos.json";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const LEAGUE_EVERY = 3 * HOUR;
const localTeamLogos = new Set(LOCAL_LOGOS.teams);
const localCompetitionLogos = new Set(LOCAL_LOGOS.competitions);

/** True for one caller only, and only if the job hasn't run within `everyMs`. */
async function claim(key: string, everyMs: number) {
  const now = new Date();
  const rows = await db
    .insert(feedState)
    .values({ key, ranAt: now })
    .onConflictDoUpdate({
      target: feedState.key,
      set: { ranAt: now },
      setWhere: lte(feedState.ranAt, new Date(now.getTime() - everyMs)),
    })
    .returning({ key: feedState.key });
  return rows.length > 0;
}

/** A league that didn't load fully is tried again in ten minutes, not three hours. */
async function retrySoon(league: string) {
  await db
    .update(feedState)
    .set({ ranAt: new Date(Date.now() - LEAGUE_EVERY + 10 * MINUTE) })
    .where(eq(feedState.key, league));
}

/** Runs `fn` over the list, a few at a time, so we stay polite to the free service. */
async function eachLimited<T>(list: T[], limit: number, fn: (item: T) => Promise<void>) {
  const queue = [...list];
  await Promise.all(
    Array.from({ length: limit }, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) await fn(item);
    })
  );
}

async function findLink(kind: "team" | "competition", externalId: string) {
  const [row] = await db
    .select({ id: feedLinks.localId })
    .from(feedLinks)
    .where(and(eq(feedLinks.kind, kind), eq(feedLinks.externalId, externalId)))
    .limit(1);
  return row?.id;
}

async function ensureCompetition(slug: string) {
  const c = COMPETITIONS.get(slug)!;
  const linked = await findLink("competition", slug);
  if (linked) {
    const [row] = await db.select({ id: competitions.id }).from(competitions).where(eq(competitions.id, linked));
    if (row) return row.id;
  }
  const logoUrl = localCompetitionLogos.has(slug) ? `/competitions/${slug}.webp` : null;
  const [row] = await db
    .insert(competitions)
    .values({ name: c.name, slug: c.local, country: c.country, type: c.type, logoUrl })
    .onConflictDoUpdate({
      target: competitions.slug,
      set: { logoUrl: sql`coalesce(${competitions.logoUrl}, ${logoUrl})` }, // keep a logo set by hand
    })
    .returning({ id: competitions.id });
  await db
    .insert(feedLinks)
    .values({ kind: "competition", externalId: slug, localId: row.id })
    .onConflictDoUpdate({ target: [feedLinks.kind, feedLinks.externalId], set: { localId: row.id } });
  return row.id;
}

type TeamInfo = { slug: string; name: string; logo: string | null; competitionId?: string; country?: string };

async function ensureTeam(t: TeamInfo) {
  const linked = await findLink("team", t.slug);
  if (linked) {
    const [row] = await db.select({ id: teams.id }).from(teams).where(eq(teams.id, linked));
    if (row) return row.id;
  }
  const override = TEAM_OVERRIDES[t.slug];
  const logoUrl = localTeamLogos.has(t.slug) ? `/teams/${t.slug}.webp` : t.logo;
  const [row] = await db
    .insert(teams)
    .values({
      name: override?.name ?? t.name,
      slug: override?.local ?? t.slug,
      logoUrl,
      competitionId: t.competitionId,
      country: t.country,
    })
    .onConflictDoUpdate({ target: teams.slug, set: { logoUrl: sql`coalesce(${teams.logoUrl}, ${logoUrl})` } })
    .returning({ id: teams.id });
  await db
    .insert(feedLinks)
    .values({ kind: "team", externalId: t.slug, localId: row.id })
    .onConflictDoUpdate({ target: [feedLinks.kind, feedLinks.externalId], set: { localId: row.id } });
  return row.id;
}

function statusOf(m: Pick<FeedMatch, "status">) {
  switch (m.status) {
    case "live":
    case "interrupted":
      return "LIVE" as const;
    case "finished":
      return "FINISHED" as const;
    case "upcoming":
      return "SCHEDULED" as const;
    case "postponed":
      return "POSTPONED" as const;
    case "cancelled":
    case "abandoned":
      return "CANCELLED" as const;
    default:
      return null; // unknown: leave the match as it is
  }
}

function minuteOf(m: Pick<FeedMatch, "live_minute" | "status_text">) {
  const minute = String(m.live_minute ?? "").trim();
  if (/^\d+(\+\d*)?$/.test(minute)) return `${minute}'`;
  return (minute || m.status_text || "").slice(0, 20) || null;
}

type FeedState = Pick<FeedMatch, "status" | "time" | "home_score" | "away_score">;

/** Writes status, time and score. A match that is already finished never goes back. */
async function applyState(matchId: string, m: FeedState) {
  const status = statusOf(m);
  if (!status) return;
  if (status === "FINISHED") {
    if (m.home_score !== null && m.away_score !== null) await finishMatch(matchId, m.home_score, m.away_score);
    return;
  }
  await db
    .update(matches)
    .set({
      status,
      kickoffAt: m.time,
      ...(status === "LIVE" ? { homeScore: m.home_score ?? 0, awayScore: m.away_score ?? 0 } : {}),
      updatedAt: new Date(),
    })
    .where(and(eq(matches.id, matchId), sql`${matches.status} <> 'FINISHED'`));
}

async function saveMatch(m: FeedMatch) {
  const [known] = await db
    .select({ id: feedMatches.matchId })
    .from(feedMatches)
    .where(eq(feedMatches.externalId, m.externalId))
    .limit(1);
  if (known) return applyState(known.id, m);

  const status = statusOf(m);
  if (!status) return;
  const competitionId = await ensureCompetition(m.competition_slug);
  const homeTeamId = await ensureTeam({ slug: m.home_slug, name: m.home, logo: m.home_logo });
  const awayTeamId = await ensureTeam({ slug: m.away_slug, name: m.away, logo: m.away_logo });
  const name = (slug: string, fallback: string) => toSlug(TEAM_OVERRIDES[slug]?.name ?? fallback);
  const slug = `${name(m.home_slug, m.home)}-vs-${name(m.away_slug, m.away)}-${m.time.toISOString().slice(0, 10)}`;

  // Starts as scheduled; applyState then sets the real status, so results are counted in one place.
  const [row] = await db
    .insert(matches)
    .values({ slug, competitionId, homeTeamId, awayTeamId, kickoffAt: m.time })
    .onConflictDoUpdate({ target: matches.slug, set: { competitionId, kickoffAt: m.time } })
    .returning({ id: matches.id });
  await db.insert(feedMatches).values({ externalId: m.externalId, matchId: row.id }).onConflictDoNothing();
  await applyState(row.id, m);
}

function lastFive(team: string, list: FeedMatch[]) {
  return list
    .filter((m) => m.status === "finished" && m.home_score !== null && m.away_score !== null)
    .sort((a, b) => a.time.getTime() - b.time.getTime())
    .slice(-5)
    .map((m) => {
      const diff = (m.home_score! - m.away_score!) * (m.home_slug === team ? 1 : -1);
      return diff > 0 ? "W" : diff < 0 ? "L" : "D";
    })
    .join("");
}

/** Teams, logos, last week's results and the next two weeks of one league. */
export async function syncLeague(league: string) {
  const config = COMPETITIONS.get(league)!;
  const competitionId = await ensureCompetition(league);
  const rows = await fetchLeagueTeams(league);
  const found = new Map<string, FeedMatch>();
  const form = new Map<string, string>();
  const played = new Map<string, FeedMatch>();
  let failed = 0;
  // A postponed match can move months ahead, so ones we already have are always updated.
  const open = await db
    .select({ id: feedMatches.externalId })
    .from(feedMatches)
    .innerJoin(matches, eq(matches.id, feedMatches.matchId))
    .where(sql`${matches.status} <> 'FINISHED'`);
  const known = new Set(open.map((m) => m.id));

  await eachLimited(rows, 4, async (r) => {
    await ensureTeam({
      slug: r.team_slug,
      name: r.team,
      logo: r.team_logo,
      ...(config.type === "league" ? { competitionId, country: config.country } : {}),
    });
    try {
      const list = await fetchTeamMatches(r.team_slug);
      form.set(r.team_slug, lastFive(r.team_slug, list));
      for (const m of list) {
        if (m.competition_slug === league && m.status === "finished" && m.home_score !== null && m.away_score !== null) played.set(m.externalId, m);
        const fromNow = m.time.getTime() - Date.now();
        const near = fromNow > -8 * DAY && fromNow < 15 * DAY;
        if (COMPETITIONS.has(m.competition_slug) && (near || known.has(m.externalId))) found.set(m.externalId, m);
      }
    } catch (e) {
      failed++;
      console.error("[feed]", e);
    }
  });

  await eachLimited([...found.values()], 3, saveMatch);

  await eachLimited([...form], 3, async ([team, value]) => {
    const id = value && (await findLink("team", team));
    if (!id) return;
    const next = gte(matches.kickoffAt, new Date());
    await db.update(matches).set({ homeForm: value }).where(and(eq(matches.homeTeamId, id), next));
    await db.update(matches).set({ awayForm: value }).where(and(eq(matches.awayTeamId, id), next));
  });
  if (config.type === "league" && !failed) await predict(league, [...played.values()], [...found.values()]);
  return { teams: rows.length, matches: found.size, failed };
}

/** Adds a forecast to coming league matches that don't have one yet. */
async function predict(league: string, played: FeedMatch[], found: FeedMatch[]) {
  const forecast = makePredictor(
    played.map((m) => ({ home: m.home_slug, away: m.away_slug, homeGoals: m.home_score!, awayGoals: m.away_score! }))
  );
  const name = (slug: string, fallback: string) => TEAM_OVERRIDES[slug]?.name ?? fallback;
  await eachLimited(found, 3, async (m) => {
    if (m.competition_slug !== league || m.status !== "upcoming") return;
    const [match] = await db
      .select({ id: matches.id, slug: matches.slug, winner: matches.predictionWinner, why: matches.predictionReasoning })
      .from(matches)
      .innerJoin(feedMatches, eq(feedMatches.matchId, matches.id))
      .where(and(eq(feedMatches.externalId, m.externalId), eq(matches.status, "SCHEDULED")));
    if (!match) return;
    const ours = PREDICTIONS.find((p) => p.match === match.slug);
    const result = forecast(m.home_slug, m.away_slug, name(m.home_slug, m.home), name(m.away_slug, m.away), ours?.chances);
    if (!result) return;
    const first = await saveForecast(match.id, result.forecast);
    // The text and the percentages come from the same run. A pick written by hand stays.
    if (match.winner && !(first && match.why?.endsWith(MODEL_NOTE))) return;
    await db.update(matches).set(result.text).where(eq(matches.id, match.id));
  });
}

function eventType(i: FeedIncident) {
  if (/red/i.test(i.type)) return "RED_CARD" as const;
  if (!i.is_goal) return null;
  if (/own/i.test(i.type)) return "OWN_GOAL" as const;
  return /penalty/i.test(i.type) ? ("PENALTY_GOAL" as const) : ("GOAL" as const);
}

async function saveEvents(matchId: string, externalId: string, incidents: FeedIncident[]) {
  let home = 0;
  let away = 0;
  const seen = new Map<string, number>();
  const rows = incidents.flatMap((i) => {
    const type = eventType(i);
    if (!type) return [];
    home = i.home_score ?? home;
    away = i.away_score ?? away;
    // The same goal keeps the same id, so the page only flashes for new ones.
    const base = `${externalId}-${type}-${i.side}-${i.time}`;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return [
      {
        id: `${base}-${n}`,
        matchId,
        type,
        team: i.side === "home" ? ("HOME" as const) : ("AWAY" as const),
        minute: i.time,
        scorerName: i.player?.slice(0, 120) || null,
        homeScoreAfter: home,
        awayScoreAfter: away,
      },
    ];
  });

  // Goals can be cancelled by VAR: drop feed events that are gone, never ones added by hand.
  await db.delete(matchEvents).where(
    and(
      eq(matchEvents.matchId, matchId),
      sql`${matchEvents.id} like ${externalId + "-%"}`,
      rows.length ? notInArray(matchEvents.id, rows.map((r) => r.id)) : undefined
    )
  );
  const start = Date.now();
  for (const [n, r] of rows.entries()) {
    await db
      .insert(matchEvents)
      .values({ ...r, createdAt: new Date(start + n) })
      .onConflictDoUpdate({
        target: matchEvents.id,
        set: { scorerName: r.scorerName, homeScoreAfter: r.homeScoreAfter, awayScoreAfter: r.awayScoreAfter },
      });
  }
}

/** Scores and goals of matches being played, plus details of ones close to now. */
export async function syncLive() {
  const now = Date.now();
  const at = (ms: number) => new Date(now + ms);
  const due = await db
    .select({ externalId: feedMatches.externalId, matchId: feedMatches.matchId, venue: matches.venue })
    .from(feedMatches)
    .innerJoin(matches, eq(matches.id, feedMatches.matchId))
    .where(
      or(
        and(inArray(matches.status, ["SCHEDULED", "LIVE"]), gte(matches.kickoffAt, at(-5 * HOUR)), lte(matches.kickoffAt, at(2 * MINUTE))),
        and(
          sql`not exists (select 1 from feed_details where key = 'match:' || ${feedMatches.matchId})`,
          gte(matches.kickoffAt, at(-8 * DAY)),
          lte(matches.kickoffAt, at(2 * DAY))
        ),
        // Line-ups come out about an hour before kick-off.
        and(
          eq(matches.status, "SCHEDULED"),
          gte(matches.kickoffAt, at(0)),
          lte(matches.kickoffAt, at(75 * MINUTE)),
          lte(feedMatches.detailsAt, at(-10 * MINUTE))
        )
      )
    )
    .orderBy(asc(sql`${matches.status} = 'FINISHED'`), asc(sql`abs(extract(epoch from ${matches.kickoffAt} - now()))`))
    .limit(40);

  await eachLimited(due, 5, async ({ externalId, matchId, venue }) => {
    try {
      const d = await fetchMatch(externalId);
      await saveDetails(matchId, d.details);
      await saveEvents(matchId, externalId, d.incidents);
      await applyState(matchId, d.match);
      if (!venue && d.venue) await db.update(matches).set({ venue: d.venue }).where(eq(matches.id, matchId));
      await db
        .update(feedMatches)
        .set({ minute: d.match.status === "live" ? minuteOf(d.match) : null, detailsAt: new Date() })
        .where(eq(feedMatches.externalId, externalId));
    } catch (e) {
      console.error("[feed]", e);
    }
  });
  return due.length;
}

/** League tables and top scorers, as shown on the site. */
export async function syncTables() {
  const name = (slug: string, fallback: string) => TEAM_OVERRIDES[slug]?.name ?? fallback;
  const local = (slug: string) => TEAM_OVERRIDES[slug]?.local ?? slug;
  await eachLimited([...LEAGUES], 2, async (league) => {
    try {
      const tables = await fetchTables(league.slug);
      const scorers = await fetchScorers(league.slug).catch(() => []);
      if (!tables.some((t) => t.rows.length)) return;
      await saveLeague(league.local, {
        groups: tables.map((t) => ({
          name: t.name,
          rows: t.rows.map((r) => ({
            pos: r.pos, slug: local(r.team_slug), name: name(r.team_slug, r.team),
            logo: localTeamLogos.has(r.team_slug) ? `/teams/${r.team_slug}.webp` : r.team_logo,
            p: r.p, w: r.w, d: r.d, l: r.l, gf: r.gf, ga: r.ga, pts: r.pts, form: r.form,
            zone: r.promo_name?.replace(/ league stage$/i, "") || null,
          })),
        })),
        scorers: scorers.map((s) => ({
          name: s.player, team: name(s.team_slug, s.team), teamSlug: local(s.team_slug),
          goals: s.goals, assists: s.assists ?? null, matches: s.matches ?? null,
        })),
      });
    } catch (e) {
      console.error("[feed]", league.slug, e);
    }
  });
}

/**
 * Called after a page is sent to a visitor. Live scores refresh at most once a
 * minute, and leagues are reloaded every three hours. The first visit ever adds
 * the missing tables, so nobody has to set anything up. Never throws.
 */
export async function refreshFeed() {
  try {
    const start = Date.now();
    if (!(await isSetUp())) await createTables();
    if (await claim("live", MINUTE)) await syncLive();
    if (await claim("tables", HOUR)) await syncTables();
    // Once: load the leagues again now, so that the matches we already have get a full forecast.
    if (await claim("forecasts:1", 3650 * DAY))
      await db.update(feedState).set({ ranAt: new Date(start - LEAGUE_EVERY) }).where(inArray(feedState.key, LEAGUES.filter((l) => l.type === "league").map((l) => l.slug)));
    if (!(await nextLeague()) && (await claim("news", 5 * MINUTE))) await writeNews(); // only once every league is loaded
    if (!(await claim("league", 3 * MINUTE))) return; // one visitor's request does the loading
    do {
      const league = await nextLeague();
      if (!league) {
        await publishNewContent();
        break;
      }
      await loadLeague(league);
      await publishNewContent();
    } while (Date.now() - start < 120_000);
  } catch (e) {
    console.error("[feed] refresh skipped:", e);
  }
}

/** The league that has waited longest, if one is due. The Premier League goes first when all are new. */
async function nextLeague() {
  const ran = new Map((await db.select().from(feedState)).map((r) => [r.key, r.ranAt.getTime()]));
  const age = (slug: string) => ran.get(slug) ?? (slug === "english-premier-league" ? -1 : 0);
  const oldest = LEAGUES.map((l) => l.slug).sort((a, b) => age(a) - age(b))[0];
  return Date.now() - age(oldest) < LEAGUE_EVERY ? null : oldest;
}

/** Once for every new set of articles and predictions in the code. */
async function publishNewContent() {
  if (await claim("banner:stake-2", 3650 * DAY)) await updateStakeBanner();
  if (!(await db.select().from(feedState).where(eq(feedState.key, "english-premier-league"))).length) return;
  const covers = createHash("sha256").update(PREPARED_NEWS.map((a) => a.cover).join()).digest("hex").slice(0, 8);
  const key = `content:${PREPARED_NEWS[0].slug}:${PREPARED_NEWS.length}:${PREDICTIONS.length}:${covers}`;
  if (!(await claim(key, 3650 * DAY))) return;
  try {
    await publishContent();
  } catch (e) {
    await db.delete(feedState).where(eq(feedState.key, key));
    throw e;
  }
}

async function loadLeague(league: string) {
  try {
    // Until it has finished, count it as due again soon: the server may stop us half way.
    await claim(league, 0);
    await retrySoon(league);
    const r = await syncLeague(league);
    if (!r.failed && r.teams) await claim(league, 0);
    return r;
  } catch (e) {
    console.error("[feed]", league, e);
    await retrySoon(league);
    return { teams: 0, matches: 0, failed: 1 };
  }
}

/** Everything at once: the daily job and the button in the admin. */
export async function syncAll(afterFirst?: () => Promise<void>) {
  const total = { teams: 0, matches: 0, failed: 0 };
  // Premier League first: the prepared news links to its matches.
  const order = [...LEAGUES].sort((a, b) => Number(b.slug === "english-premier-league") - Number(a.slug === "english-premier-league"));
  for (const [i, l] of order.entries()) {
    const r = await loadLeague(l.slug);
    total.teams += r.teams;
    total.matches += r.matches;
    total.failed += r.failed;
    if (i === 0) await afterFirst?.();
  }
  await claim("live", 0);
  await syncLive();
  return total;
}
