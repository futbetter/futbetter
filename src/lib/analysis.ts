import type { MatchDetails, TableRow } from "@/lib/feed/details";

export const ordinal = (n: number) => {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  return `${n}${teen ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
};
const per = (goals: number, games: number) => (goals / games).toFixed(1);
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** How a finished match went, in words. Every sentence comes from a number in the feed. */
export function matchStory(home: string, away: string, h: number, a: number, d: MatchDetails): string[] {
  const out: string[] = [];
  const stat = (label: string) => d.stats.find((s) => s.label === label);
  const winner = h > a ? "home" : a > h ? "away" : null;
  const name = { home, away };
  const loser = winner === "home" ? "away" : "home";

  if (d.halfTime) {
    const [x, y] = d.halfTime;
    const ahead = x > y ? "home" : y > x ? "away" : null;
    if (h + a === 0) out.push("Neither team found a goal in either half.");
    else if (!ahead) out.push(`It was ${x}-${y} at half time${winner ? `, and ${name[winner]} won it after the break` : ""}.`);
    else if (!winner) out.push(`${name[ahead]} led ${Math.max(x, y)}-${Math.min(x, y)} at half time, but could not hold on.`);
    else if (ahead === winner) out.push(`${name[winner]} already led ${Math.max(x, y)}-${Math.min(x, y)} at half time.`);
    else out.push(`${name[ahead]} led ${Math.max(x, y)}-${Math.min(x, y)} at half time, but ${name[winner]} came back to win.`);
  }

  const ball = stat("Ball Possession");
  if (ball && ball.home + ball.away > 0) {
    const gap = Math.abs(ball.home - ball.away);
    const top = ball.home > ball.away ? "home" : "away";
    out.push(
      gap < 4
        ? `Possession was almost even: ${ball.home}% for ${home}, ${ball.away}% for ${away}.`
        : `${name[top]} had more of the ball, ${Math.max(ball.home, ball.away)}% to ${Math.min(ball.home, ball.away)}%.`
    );
  }

  const on = stat("Shots on Target");
  if (on && on.home + on.away > 0) {
    const top = on.home > on.away ? "home" : on.away > on.home ? "away" : null;
    const numbers = `${Math.max(on.home, on.away)} to ${Math.min(on.home, on.away)}`;
    if (!top) out.push(`Both teams had ${count(on.home, "shot")} on target.`);
    else if (winner && top === loser) out.push(`${name[loser]} had more shots on target, ${numbers}, but ${name[winner]} used their chances better.`);
    else out.push(`${name[top]} had more shots on target, ${numbers}.`);
  }

  const reds = d.incidents.filter((i) => i.kind === "red");
  for (const r of reds) out.push(`${name[r.side]} went down to ${11 - reds.filter((x) => x.side === r.side && x.minute <= r.minute).length} men in minute ${r.minute}${r.player ? ` when ${r.player} was sent off` : ""}.`);

  const goals = d.incidents.filter((i) => i.kind === "goal" || i.kind === "penalty" || i.kind === "own goal");
  const last = goals.at(-1);
  if (winner && Math.abs(h - a) === 1 && goals.length === h + a && last && last.side === winner && last.minute >= 80)
    out.push(`The winning goal came late, in minute ${last.minute}.`);
  return out;
}

/** The two teams before a match, from the league table. */
export function tableStory(home: TableRow, away: TableRow): string[] {
  const line = (r: TableRow) =>
    `${r.name} are ${ordinal(r.pos)} with ${count(r.pts, "point")} from ${count(r.p, "game")}. They score ${per(r.gf, r.p)} and concede ${per(r.ga, r.p)} goals a game.`;
  if (!home.p || !away.p) return [];
  const gap = Math.abs(home.pts - away.pts);
  const top = home.pts > away.pts ? home : away;
  return [line(home), line(away), gap === 0 ? "They have the same number of points." : `${top.name} are ${count(gap, "point")} ahead.`];
}
