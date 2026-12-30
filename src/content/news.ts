/** Articles written with the site update of 30 December 2026. The admin's setup button publishes them once. */
export type PreparedArticle = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  publishAt: string;
  cover: string;
  tags: string[];
  /** Team addresses of the match it is about, if any. */
  match?: { home: string; away: string };
  body: string;
};

const source = (...links: [string, string][]) =>
  `\n\n*Source${links.length > 1 ? "s" : ""}: ${links.map(([name, url]) => `[${name}](${url})`).join(", ")}*`;

export const PREPARED_NEWS: PreparedArticle[] = [
  {
    slug: "leeds-hit-hull-for-five-as-city-draw-at-everton",
    title: "Leeds hit Hull for five as City are held at Everton",
    subtitle: "Manchester City could only cut Arsenal's lead to three points, and Leeds climbed into the top four.",
    category: "Premier League",
    publishAt: "2026-12-30T03:10:00Z",
    cover: "/news/everton-manchester-city.jpg",
    tags: ["Premier League", "Leeds United", "Manchester City"],
    match: { home: "everton", away: "manchester-city" },
    body: `Manchester City drew 0-0 at Everton on Tuesday night and missed the chance to put real pressure on Arsenal. City are three points behind the leaders, who have a game in hand.

Enzo Maresca left out Gianluigi Donnarumma, and Geronimo Rulli kept a clean sheet on his Premier League debut. Everton came closest: Kiernan Dewsbury-Hall hit the crossbar. They have now gone eight league games without a win.

## Five for Leeds

Leeds won 5-0 at Hull and moved up to fourth. Dominic Calvert-Lewin scored an early penalty, his 11th league goal of the season. James Justin and Nico Elvedi made it three before half-time, and Anton Stach scored twice in the last ten minutes. It was Hull's first home defeat of the season.

## Spurs and Brighton share the points

Omar Marmoush put Tottenham ahead soon after returning to the starting team. Charalampos Kostoulas equalised before half-time and it finished 1-1. Brighton stay third.${source(["Al Jazeera", "https://www.aljazeera.com/sports/2026/12/29/man-city-stumble-in-everton-stalemate-brighton-held-by-spurs"])}`,
  },
  {
    slug: "premier-league-wednesday-30-december-seven-matches",
    title: "Seven Premier League matches on Wednesday: times and what to watch",
    subtitle: "Arsenal go to Fulham, and Aston Villa host Liverpool in the match of the night.",
    category: "Premier League",
    publishAt: "2026-12-30T03:08:00Z",
    cover: "/news/aston-villa-liverpool.jpg",
    tags: ["Premier League", "Fixtures"],
    body: `The last Premier League night of 2026 has seven matches. All times are GMT.

- **19:30** Fulham v Arsenal
- **19:30** Manchester United v Sunderland
- **19:30** Newcastle United v Nottingham Forest
- **19:30** Crystal Palace v Bournemouth
- **19:30** Coventry City v Brentford
- **20:15** Aston Villa v Liverpool
- **20:15** Ipswich Town v Chelsea

Arsenal have 38 points from 17 games and can go six clear of Manchester City with a win. At the other end, Fulham, Crystal Palace and Ipswich all have 13 points, one fewer than Manchester United.

You can follow every score live on our [matches page](/matches).${source(["Sport News Africa", "https://sportnewsafrica.com/en/news/premier-league-fixtures-midweek-schedule-and-kick-off-times-29-30-december-2026/"], ["SportScore", "https://sportscore.com/"])}`,
  },
  {
    slug: "aston-villa-v-liverpool-team-news-30-december",
    title: "Aston Villa v Liverpool: Kerkez banned, Van Dijk a doubt",
    subtitle: "Villa are unbeaten in 13 league games and only two points behind their visitors.",
    category: "Injuries",
    publishAt: "2026-12-30T03:06:00Z",
    cover: "/news/aston-villa-liverpool.jpg",
    tags: ["Aston Villa", "Liverpool", "Premier League"],
    match: { home: "aston-villa", away: "liverpool" },
    body: `Aston Villa will go above Liverpool if they win at Villa Park on Wednesday (20:15 GMT). Villa have 28 points and Liverpool 30.

Unai Emery's team have won three in a row and have not lost in 13 league games. Liverpool, coached by Andoni Iraola, drew 1-1 at Hull last time out.

## Who is missing

**Aston Villa:** Joao Gomes is suspended. Leon Goretzka and Amadou Onana are injured. Victor Lindelof is a doubt.

**Liverpool:** Milos Kerkez is suspended. Virgil van Dijk (knee) and Ryan Gravenberch (heel) are doubts. Conor Bradley, Hugo Ekitike and Wataru Endo are out for longer. Bradley Barcola and Cody Gakpo missed the Hull game but could be back.${source(["Sports Mole", "https://www.sportsmole.co.uk/football/aston-villa/top-four-race/preview/aston-villa-vs-liverpool-prediction-team-news-lineups_611993.html"])}`,
  },
  {
    slug: "fulham-v-arsenal-team-news-30-december",
    title: "Fulham v Arsenal: Saka unlikely as the leaders visit a team in trouble",
    subtitle: "Fulham have lost three in a row without scoring.",
    category: "Injuries",
    publishAt: "2026-12-30T03:04:00Z",
    cover: "/news/fulham-arsenal.jpg",
    tags: ["Fulham", "Arsenal", "Premier League"],
    match: { home: "fulham", away: "arsenal" },
    body: `Arsenal finish 2026 at Craven Cottage on Wednesday (19:30 GMT), top of the table and sure to stay there overnight. They drew 1-1 at Crystal Palace on Sunday.

Fulham are in the bottom three. They have lost their last three league games without scoring, the latest 4-0 to Brighton, and there is pressure on manager Alvaro Arbeloa.

## Who is missing

**Fulham:** Ryan Sessegnon, Oscar Bobb, Josh King and Benjamin Lecomte are injured. Antonee Robinson and Shea Charles are back from suspension.

**Arsenal:** Bukayo Saka has a thigh injury and only a small chance of playing.${source(["Sports Mole", "https://www.sportsmole.co.uk/football/arsenal/preview/fulham-vs-arsenal-prediction-team-news-lineups_611947.html"])}`,
  },
  {
    slug: "manchester-united-injury-update-before-sunderland",
    title: "Manchester United: Martinez trains, Mount a doubt for Sunderland",
    subtitle: "Mauricio Pochettino says his injured players will be checked day by day.",
    category: "Injuries",
    publishAt: "2026-12-30T03:02:00Z",
    cover: "/news/manchester-united-sunderland.jpg",
    tags: ["Manchester United", "Sunderland", "Premier League"],
    match: { home: "manchester-united", away: "sunderland" },
    body: `Lisandro Martinez trained on Tuesday and could return when Manchester United play Sunderland at Old Trafford on Wednesday (19:30 GMT). The defender had been out for three weeks.

Mason Mount missed the session with a knock from the 2-0 win over Nottingham Forest. Joshua Zirkzee was also absent. Matheus Cunha did not play against Forest because of injury and illness, and Matthijs de Ligt is still out with a back problem.

Leny Yoro, Carlos Baleba, Benjamin Sesko and Manuel Ugarte are long-term absentees.

United are 17th with 14 points, one place above the bottom three. Sunderland have 17.${source(["Newshub", "https://www.newshub.co.uk/sport/2026/12/29/pochettino-gives-man-utd-injury-update-before-sunderland/"])}`,
  },
  {
    slug: "napoli-agree-andre-deal-with-corinthians",
    title: "Napoli close to signing Andre from Corinthians",
    subtitle: "The Brazilian midfielder is due for a medical on Wednesday, according to reports in Italy.",
    category: "Transfers",
    publishAt: "2026-12-30T03:00:00Z",
    cover: "/news/napoli.jpg",
    tags: ["Napoli", "Transfers", "Serie A"],
    body: `Napoli have agreed a deal for the young Brazilian midfielder Andre, Italian media report. The fee is said to be close to 13 million euros. He is expected to have a medical on Wednesday and then sign for five years.

Striker Lorenzo Lucca could leave. Napoli and Genoa are in advanced talks about a loan.

Frosinone have already completed a signing: Swedish forward Paulos Abraham joins from Hammarby on a five-year contract.${source(["Yardbarker", "https://yardbarker.com/soccer/articles/transfer_news_in_italy_29_december_napoli_land_andr_lucca_nears_genoa_cagliari_overhaul_and_abraham_joins_frosinone/s1_17790_44775552"])}`,
  },
  {
    slug: "football-this-weekend-1-3-january-2027",
    title: "No big matches on New Year's Eve: when football is back",
    subtitle: "The top five leagues rest on 31 December. Leeds and Everton open 2027.",
    category: "Premier League",
    publishAt: "2026-12-30T02:58:00Z",
    cover: "/news/leeds-united-everton.jpg",
    tags: ["Fixtures", "Premier League", "La Liga", "Serie A", "Ligue 1"],
    match: { home: "leeds-united", away: "everton" },
    body: `There are no matches in Europe's top five leagues on Thursday 31 December. The first one of the new year is **Leeds United v Everton** on Friday 1 January at 20:00 GMT.

Manchester United go to Brighton on Saturday 2 January (12:30 GMT), and Manchester City play Tottenham on Sunday.

La Liga, Serie A and Ligue 1 are back the same weekend. Real Madrid host Getafe, Barcelona visit Espanyol, and Juventus go to Bologna.

See days, times and live scores on our [matches page](/matches).${source(["openfootball", "https://github.com/openfootball/football.json"], ["SportScore", "https://sportscore.com/"])}`,
  },
];
