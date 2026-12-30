export type FeedCompetition = { slug: string; name: string; local: string; country: string; type: "league" | "cup" };

/** Loaded in full, in the order they appear on the site. */
export const LEAGUES: FeedCompetition[] = [
  { slug: "uefa-champions-league", name: "UEFA Champions League", local: "uefa-champions-league", country: "Europe", type: "cup" },
  { slug: "english-premier-league", name: "Premier League", local: "premier-league", country: "England", type: "league" },
  { slug: "spanish-la-liga", name: "La Liga", local: "la-liga", country: "Spain", type: "league" },
  { slug: "italian-serie-a", name: "Serie A", local: "serie-a", country: "Italy", type: "league" },
  { slug: "bundesliga", name: "Bundesliga", local: "bundesliga", country: "Germany", type: "league" },
  { slug: "french-ligue-1", name: "Ligue 1", local: "ligue-1", country: "France", type: "league" },
  { slug: "uefa-europa-league", name: "UEFA Europa League", local: "uefa-europa-league", country: "Europe", type: "cup" },
  { slug: "netherlands-eredivisie", name: "Eredivisie", local: "eredivisie", country: "Netherlands", type: "league" },
  { slug: "portuguese-primeria-liga", name: "Primeira Liga", local: "primeira-liga", country: "Portugal", type: "league" },
  { slug: "georgia-erovnuli-liga", name: "Erovnuli Liga", local: "erovnuli-liga", country: "Georgia", type: "league" },
];

/** Only the ties of clubs from the leagues above. */
const CUPS: FeedCompetition[] = [
  { slug: "fa-cup", name: "FA Cup", local: "fa-cup", country: "England", type: "cup" },
  { slug: "english-football-league-cup", name: "EFL Cup", local: "efl-cup", country: "England", type: "cup" },
  { slug: "copa-del-rey", name: "Copa del Rey", local: "copa-del-rey", country: "Spain", type: "cup" },
  { slug: "coppa-italia", name: "Coppa Italia", local: "coppa-italia", country: "Italy", type: "cup" },
  { slug: "dfb-pokal", name: "DFB-Pokal", local: "dfb-pokal", country: "Germany", type: "cup" },
  { slug: "coupe-de-france", name: "Coupe de France", local: "coupe-de-france", country: "France", type: "cup" },
];

export const COMPETITIONS = new Map([...LEAGUES, ...CUPS].map((c) => [c.slug, c]));

const ORDER = [...LEAGUES, ...CUPS].map((c) => c.local);
export function competitionRank(slug: string | null | undefined) {
  const i = slug ? ORDER.indexOf(slug) : -1;
  return i === -1 ? ORDER.length : i;
}

/** Feed names that read oddly, or clubs the site already had under another address. */
export const TEAM_OVERRIDES: Record<string, { name?: string; local?: string }> = {
  "bournemouth-afc": { name: "Bournemouth" },
  "brighton-hove-albion": { name: "Brighton & Hove Albion" },
  "fc-barcelona": { name: "Barcelona", local: "barcelona" },
  "fc-bayern-munich": { name: "Bayern Munich", local: "bayern-munich" },
  "celtic-fc": { name: "Celtic" },
  "sevilla-fc": { name: "Sevilla" },
  "villarreal-cf": { name: "Villarreal" },
  "valencia-cf": { name: "Valencia" },
  "losc-lille": { name: "Lille" },
  "havre-athletic-club": { name: "Le Havre" },
};

/** Used to choose the match shown first on the home page. */
export const BIG_CLUBS = new Set([
  "arsenal", "aston-villa", "chelsea", "liverpool", "manchester-city", "manchester-united", "tottenham-hotspur",
  "real-madrid", "barcelona", "atletico-madrid", "bayern-munich", "borussia-dortmund",
  "juventus", "inter-milan", "ac-milan", "napoli", "as-roma", "paris-saint-germain", "marseille",
]);

