import { eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { feedDetails } from "@/lib/db/schema";

export type Side = "home" | "away";
export type Incident = {
  minute: number;
  kind: "goal" | "penalty" | "own goal" | "yellow" | "red" | "sub";
  side: Side;
  player: string | null;
  playerIn: string | null;
  playerOut: string | null;
};
export type Stat = { label: string; home: number; away: number; suffix: string };
export type Lineup = { formation: string | null; xi: Player[]; subs: Player[] };
export type Player = { name: string; number: number | null };
export type MatchDetails = {
  referee: string | null;
  round: string | null;
  halfTime: [number, number] | null;
  incidents: Incident[];
  stats: Stat[];
  lineups: { confirmed: boolean; home: Lineup; away: Lineup } | null;
};

export type TableRow = {
  pos: number;
  slug: string;
  name: string;
  logo: string | null;
  p: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  pts: number;
  form: string;
  /** "Champions League", "Relegation"… */
  zone: string | null;
};
export type Scorer = { name: string; team: string; teamSlug: string; goals: number; assists: number | null; matches: number | null };
/** What the model thinks of a match, in percent. Saved once, before kick-off, so it can be checked afterwards. */
export type Forecast = {
  /** Home win, draw, away win. */
  chances: [number, number, number];
  over15: number;
  over25: number;
  over35: number;
  both: number;
  /** The most likely score that fits the result we expect: home, away, percent. */
  score: [number, number, number];
};
export type LeagueData = { groups: { name: string; rows: TableRow[] }[]; scorers: Scorer[] };

const forecastKey = (id: string) => `forecast:${id}`;
const matchKey = (id: string) => `match:${id}`;
const leagueKey = (slug: string) => `league:${slug}`;

async function save(key: string, data: MatchDetails | LeagueData) {
  await db
    .insert(feedDetails)
    .values({ key, data })
    .onConflictDoUpdate({ target: feedDetails.key, set: { data, updatedAt: sql`now()` } });
}
export const saveDetails = (matchId: string, d: MatchDetails) => save(matchKey(matchId), d);
export const saveLeague = (slug: string, d: LeagueData) => save(leagueKey(slug), d);

/** True only the first time: a forecast never changes once it is out. */
export async function saveForecast(matchId: string, data: Forecast) {
  const rows = await db.insert(feedDetails).values({ key: forecastKey(matchId), data }).onConflictDoNothing().returning({ key: feedDetails.key });
  return rows.length > 0;
}

/** Empty until the feed has loaded them, and never breaks a page. */
async function read<T>(key: string): Promise<T | null> {
  try {
    const [row] = await db.select().from(feedDetails).where(eq(feedDetails.key, key)).limit(1);
    return (row?.data as T) ?? null;
  } catch {
    return null;
  }
}
export const getMatchDetails = (matchId: string) => read<MatchDetails>(matchKey(matchId));
export const getLeague = (slug: string | null | undefined) => (slug ? read<LeagueData>(leagueKey(slug)) : Promise.resolve(null));

export const getForecast = (matchId: string) => read<Forecast>(forecastKey(matchId));

export async function getForecasts(matchIds: string[]) {
  if (!matchIds.length) return new Map<string, Forecast>();
  try {
    const rows = await db.select().from(feedDetails).where(inArray(feedDetails.key, matchIds.map(forecastKey)));
    return new Map(rows.map((r) => [r.key.slice("forecast:".length), r.data as Forecast]));
  } catch {
    return new Map<string, Forecast>();
  }
}

export async function getManyDetails(matchIds: string[]) {
  if (!matchIds.length) return new Map<string, MatchDetails>();
  const rows = await db.select().from(feedDetails).where(inArray(feedDetails.key, matchIds.map(matchKey)));
  return new Map(rows.map((r) => [r.key.slice("match:".length), r.data as MatchDetails]));
}

export const findRow = (league: LeagueData | null, slug: string) => league?.groups.flatMap((g) => g.rows).find((r) => r.slug === slug) ?? null;
