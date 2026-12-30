import type { Forecast } from "./details";

export const MODEL_NOTE = "Our simple model uses recent league goals and home advantage. It does not know about injuries.";

type Result = { home: string; away: string; homeGoals: number; awayGoals: number };

const poisson = (mean: number, k: number) => {
  let p = Math.exp(-mean);
  for (let i = 1; i <= k; i++) p *= mean / i;
  return p;
};

const MIN_GAMES = 6;

/**
 * A simple forecast from recent league results: how much each team scores and
 * concedes compared with the league average, plus home advantage. It knows
 * nothing about injuries or line-ups, and the text on the site says so.
 */
export function makePredictor(results: Result[]) {
  const n = results.length;
  const homeAvg = results.reduce((s, r) => s + r.homeGoals, 0) / n;
  const awayAvg = results.reduce((s, r) => s + r.awayGoals, 0) / n;
  const avg = (homeAvg + awayAvg) / 2;

  const strength = (team: string) => {
    const own = results.filter((r) => r.home === team || r.away === team);
    const scored = own.reduce((s, r) => s + (r.home === team ? r.homeGoals : r.awayGoals), 0);
    const conceded = own.reduce((s, r) => s + (r.home === team ? r.awayGoals : r.homeGoals), 0);
    // Four average games are added, so a short run of results doesn't decide everything.
    const games = own.length + 4;
    return { games: own.length, scored, conceded, attack: (scored + 4 * avg) / games / avg, defence: (conceded + 4 * avg) / games / avg };
  };

  /** `known` are the chances we already published for this match, if any. */
  return (home: string, away: string, homeName: string, awayName: string, known?: Forecast["chances"]) => {
    if (n < 30 || !avg) return null;
    const h = strength(home);
    const a = strength(away);
    if (h.games < MIN_GAMES || a.games < MIN_GAMES) return null;
    const homeMean = homeAvg * h.attack * a.defence;
    const awayMean = awayAvg * a.attack * h.defence;
    let [win, draw, lose] = [0, 0, 0];
    let [over15, over25, over35, both] = [0, 0, 0, 0];
    const scores: Forecast["score"][] = [];
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 12; j++) {
        const p = poisson(homeMean, i) * poisson(awayMean, j);
        if (i > j) win += p;
        else if (i === j) draw += p;
        else lose += p;
        if (i + j > 1) over15 += p;
        if (i + j > 2) over25 += p;
        if (i + j > 3) over35 += p;
        if (i && j) both += p;
        scores.push([i, j, p]);
      }
    const pct = (x: number) => Math.round((100 * x) / (win + draw + lose));
    const best = Math.max(win, draw, lose);
    const winner = best === win ? ("HOME" as const) : best === lose ? ("AWAY" as const) : ("DRAW" as const);
    const result: Forecast["chances"] = known ?? [pct(win), pct(draw), pct(lose)];
    const expected = result.indexOf(Math.max(...result)); // 0 home, 1 draw, 2 away
    const top = scores.filter(([i, j]) => (i > j ? 0 : i === j ? 1 : 2) === expected).sort((x, y) => y[2] - x[2])[0];
    const forecast: Forecast = { chances: result, over15: pct(over15), over25: pct(over25), over35: pct(over35), both: pct(both), score: [top[0], top[1], pct(top[2])] };
    const line = (name: string, s: typeof h) => `${name}: ${s.scored} scored and ${s.conceded} conceded in the last ${s.games} league games`;
    const text = {
      predictionWinner: winner,
      predictionConfidence: pct(best),
      predictionReasoning: `${homeName} ${pct(win)}%, draw ${pct(draw)}%, ${awayName} ${pct(lose)}%. ${MODEL_NOTE}`,
      predictionKeyFactors: [line(homeName, h), line(awayName, a)],
    };
    return { text, forecast };
  };
}
