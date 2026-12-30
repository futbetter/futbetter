import { z } from "zod";
import type { Incident, Lineup, MatchDetails, Stat } from "./details";

const API = "https://sportscore.com/api/widget";

const score = z.union([z.string(), z.number()]).nullish().transform((v) => {
  const n = v === null || v === undefined || v === "" ? NaN : Number(v);
  return Number.isInteger(n) && n >= 0 && n < 100 ? n : null;
});
const slug = z.string().regex(/^[a-z0-9-]{1,120}$/);
const logo = z
  .string()
  .nullish()
  .transform((v) => (v?.startsWith("https://img.thesports.com/") ? v : null));

const matchSchema = z.object({
  home: z.string().min(1).max(120),
  away: z.string().min(1).max(120),
  home_slug: slug,
  away_slug: slug,
  home_logo: logo,
  away_logo: logo,
  home_score: score,
  away_score: score,
  status: z.string(),
  status_text: z.string().nullish(),
  live_minute: z.union([z.string(), z.number()]).nullish(),
  time: z.coerce.date(),
  competition_slug: z.string(),
  url: z.string(),
});
export type FeedMatch = z.infer<typeof matchSchema> & { externalId: string };

const incidentSchema = z.object({
  time: z.number().int().min(0).max(150),
  type: z.string(),
  side: z.enum(["home", "away"]),
  player: z.string().nullish(),
  is_goal: z.boolean().nullish(),
  is_card: z.boolean().nullish(),
  is_sub: z.boolean().nullish(),
  player_in: z.string().nullish(),
  player_out: z.string().nullish(),
  home_score: score,
  away_score: score,
});
export type FeedIncident = z.infer<typeof incidentSchema>;

const count = z.coerce.number().int().min(0).max(1000).catch(0);
const rowSchema = z.object({
  team: z.string().min(1).max(120),
  team_slug: slug,
  team_logo: logo,
  pos: count,
  p: count,
  w: count,
  d: count,
  l: count,
  gf: count,
  ga: count,
  pts: z.coerce.number().int().min(-100).max(1000).catch(0),
  form: z.string().regex(/^[WDL]*$/).catch(""),
  promo_name: z.string().max(80).nullish(),
});
const scorerSchema = z.object({
  player: z.string().min(1).max(120),
  team: z.string().max(120),
  team_slug: slug,
  goals: count,
  assists: z.number().int().nullish(),
  matches: z.number().int().nullish(),
});
const statSchema = z.object({ label: z.string().min(1).max(40), home: z.number(), away: z.number(), suffix: z.string().max(3).catch("") });
const playerSchema = z.object({ name: z.string().min(1).max(120), number: z.number().int().nullish() });

// The free service refuses callers who ask too fast, so requests start at least this far apart.
const GAP_MS = 200;
let nextStart = 0;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get(endpoint: string, params: Record<string, string>) {
  const url = `${API}/${endpoint}/?${new URLSearchParams({ sport: "football", ...params })}`;
  for (let attempt = 1; ; attempt++) {
    const start = Math.max(Date.now(), nextStart);
    nextStart = start + GAP_MS;
    await wait(start - Date.now());
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000), headers: { accept: "application/json" } });
    if (res.ok) return res.json() as Promise<Record<string, unknown>>;
    if (res.status !== 429 || attempt === 4) throw new Error(`SportScore ${endpoint} ${JSON.stringify(params)}: ${res.status}`);
    const seconds = Math.min(Number(res.headers.get("retry-after")) || attempt * 3, 15);
    nextStart = Math.max(nextStart, Date.now() + seconds * 1000); // everyone pauses
  }
}

/** Keeps the good rows and drops the ones that don't look right. */
function keepValid<T extends z.ZodType>(schema: T, list: unknown): z.infer<T>[] {
  if (!Array.isArray(list)) return [];
  return list.flatMap((item) => {
    const r = schema.safeParse(item);
    return r.success ? [r.data] : [];
  });
}

function withId(m: z.infer<typeof matchSchema>): FeedMatch | null {
  const externalId = m.url.split("/").filter(Boolean).pop() ?? "";
  return /^[a-z0-9]{6,40}$/.test(externalId) ? { ...m, externalId } : null;
}

export async function fetchTables(league: string) {
  const data = await get("standings", { slug: league });
  const tables = Array.isArray(data.tables) ? (data.tables as { group?: unknown; rows?: unknown }[]) : [];
  return tables.map((t) => ({ name: typeof t.group === "string" ? t.group.slice(0, 60) : "", rows: keepValid(rowSchema, t.rows) }));
}

export async function fetchLeagueTeams(league: string) {
  return (await fetchTables(league)).flatMap((t) => t.rows);
}

export async function fetchScorers(league: string) {
  const data = await get("topscorers", { slug: league, limit: "10" });
  return keepValid(scorerSchema, data.scorers);
}

export async function fetchTeamMatches(team: string, limit = 16) {
  const data = await get("team", { slug: team, limit: String(limit) });
  return keepValid(matchSchema, data.matches).map(withId).filter((m) => m !== null);
}

export async function fetchMatch(externalId: string) {
  const data = await get("match", { id: externalId });
  const raw = data.match as Record<string, unknown> | undefined;
  const parsed = matchSchema.safeParse(raw);
  if (!parsed.success) throw new Error(`SportScore match ${externalId}: unexpected answer`);
  return {
    match: parsed.data,
    venue: typeof raw?.venue === "string" && raw.venue ? raw.venue.slice(0, 120) : null,
    incidents: keepValid(incidentSchema, raw?.incidents),
    details: detailsOf(raw ?? {}),
  };
}

const text = (v: unknown, max = 80) => (typeof v === "string" && v ? v.slice(0, max) : null);

function kindOf(i: FeedIncident): Incident["kind"] | null {
  if (i.is_sub) return "sub";
  if (/red/i.test(i.type)) return "red"; // also a second yellow
  if (/yellow/i.test(i.type)) return "yellow";
  if (!i.is_goal) return null;
  return /own/i.test(i.type) ? "own goal" : /penalty/i.test(i.type) ? "penalty" : "goal";
}

function detailsOf(raw: Record<string, unknown>): MatchDetails {
  const halfTime = [score.safeParse(raw.home_ht_score).data ?? null, score.safeParse(raw.away_ht_score).data ?? null];
  const l = raw.lineups as Record<string, unknown> | null | undefined;
  const lineup = (side: "home" | "away"): Lineup => {
    const list = (key: string) => keepValid(playerSchema, l?.[`${side}_${key}`]).map((p) => ({ name: p.name, number: p.number ?? null }));
    return { formation: text(l?.[`${side}_formation`], 20), xi: list("xi"), subs: list("subs") };
  };
  const home = lineup("home");
  const away = lineup("away");
  return {
    referee: text(raw.referee),
    round: text(raw.round),
    halfTime: halfTime[0] !== null && halfTime[1] !== null ? [halfTime[0], halfTime[1]] : null,
    incidents: keepValid(incidentSchema, raw.incidents).flatMap((i) => {
      const kind = kindOf(i);
      return kind ? [{ minute: i.time, kind, side: i.side, player: text(i.player), playerIn: text(i.player_in), playerOut: text(i.player_out) }] : [];
    }),
    stats: keepValid(statSchema, raw.stats) as Stat[],
    lineups: home.xi.length === 11 && away.xi.length === 11 ? { confirmed: l?.confirmed === true, home, away } : null,
  };
}
