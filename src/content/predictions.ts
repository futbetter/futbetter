/** Our own predictions for single matches, from the videos and articles. They replace the automatic ones. */
export type MatchPrediction = {
  /** Address of the match page. */
  match: string;
  winner: "HOME" | "DRAW" | "AWAY";
  /** Home win, draw, away win, in percent. */
  chances: [number, number, number];
  why: string;
  facts: string[];
};

export const PREDICTIONS: MatchPrediction[] = [
  {
    match: "coventry-city-vs-brentford-2026-12-30",
    winner: "AWAY",
    chances: [23, 23, 54],
    why: "Brentford concede far less than their numbers suggest, and Coventry concede more.",
    facts: [
      "Coventry let in 37 goals from chances worth about 30",
      "Brentford let in 17 goals from chances worth about 28",
      "Brentford have lost one of their eight away games",
    ],
  },
  {
    match: "crystal-palace-vs-bournemouth-2026-12-30",
    winner: "AWAY",
    chances: [23, 22, 55],
    why: "Bournemouth waste chances, but Palace give up better chances than anyone else in the league.",
    facts: [
      "Bournemouth scored 2 goals from their last 88 shots",
      "Bournemouth have missed 37 big chances this season",
      "Palace have one clean sheet in 17 games",
    ],
  },
  {
    match: "fulham-vs-arsenal-2026-12-30",
    winner: "AWAY",
    chances: [18, 24, 58],
    why: "The leaders are favourites, but it may not be easy: their last four away games all finished level.",
    facts: [
      "Arsenal kept seven clean sheets in ten games, then none in seven",
      "Fulham lost 2-0, 3-0 and 4-0 in their last three games",
    ],
  },
  {
    match: "manchester-united-vs-sunderland-2026-12-30",
    winner: "HOME",
    chances: [48, 23, 29],
    why: "United have taken more shots than any other team and have won only at Old Trafford.",
    facts: [
      "United have 322 shots, the most in the league, but are 17th",
      "All three of United's wins came at home",
      "Sunderland are unbeaten in four",
    ],
  },
  {
    match: "newcastle-united-vs-nottingham-forest-2026-12-30",
    winner: "HOME",
    chances: [37, 27, 36],
    why: "Almost too close to call. Newcastle are ahead by a single percentage point.",
    facts: [
      "Newcastle have 9 points from nine home games and 16 from eight away",
      "Forest scored 17 goals from chances worth almost 28",
    ],
  },
  {
    match: "aston-villa-vs-liverpool-2026-12-30",
    winner: "AWAY",
    chances: [37, 25, 38],
    why: "The closest match of the night. Liverpool are ahead by a single percentage point.",
    facts: [
      "Villa scored 31 goals from chances worth about 27",
      "Liverpool conceded 17 goals from chances worth about 22",
      "Two points separate them: Liverpool 30, Villa 28",
    ],
  },
  {
    match: "ipswich-town-vs-chelsea-2026-12-30",
    winner: "AWAY",
    chances: [26, 22, 52],
    why: "Ipswich have scored once in their last five league games.",
    facts: [
      "Ipswich have one clean sheet in 17 games",
      "Chelsea have scored 33 goals, Ipswich 18",
    ],
  },
];
