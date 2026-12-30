import type { Forecast } from "@/lib/feed/details";

export type Outcome = "HOME" | "DRAW" | "AWAY";
export type Risk = "low" | "medium" | "high";
type Kind = "result" | "double" | "goals" | "both" | "score";
export type Tip = {
  id: string;
  kind: Kind;
  label: string;
  /** How likely our model thinks it is. */
  pct: number;
  risk: Risk;
  /** Was it right, for a given final score. */
  right: (home: number, away: number) => boolean;
};

/** The label follows from the percentage alone. */
export const riskOf = (pct: number): Risk => (pct >= 65 ? "low" : pct >= 40 ? "medium" : "high");
export const RISK_TEXT: Record<Risk, string> = { low: "Low risk", medium: "Medium risk", high: "High risk" };

/** Everything the model can say about one match. */
export function allTips(f: Forecast, home: string, away: string): Tip[] {
  const tip = (id: string, kind: Kind, label: string, pct: number, right: Tip["right"]): Tip => ({ id, kind, label, pct, risk: riskOf(pct), right });
  const [h, d, a] = f.chances;
  return [
    tip("home", "result", `${home} to win`, h, (x, y) => x > y),
    tip("draw", "result", "Draw", d, (x, y) => x === y),
    tip("away", "result", `${away} to win`, a, (x, y) => x < y),
    tip("home-draw", "double", `${home} not to lose`, h + d, (x, y) => x >= y),
    tip("away-draw", "double", `${away} not to lose`, a + d, (x, y) => x <= y),
    tip("over15", "goals", "2 or more goals", f.over15, (x, y) => x + y >= 2),
    tip("over25", "goals", "3 or more goals", f.over25, (x, y) => x + y >= 3),
    tip("under25", "goals", "2 goals or fewer", 100 - f.over25, (x, y) => x + y <= 2),
    tip("under35", "goals", "3 goals or fewer", 100 - f.over35, (x, y) => x + y <= 3),
    tip("both", "both", "Both teams to score", f.both, (x, y) => x > 0 && y > 0),
    tip("score", "score", `Final score ${f.score[0]}-${f.score[1]}`, f.score[2], (x, y) => x === f.score[0] && y === f.score[1]),
  ];
}

/** Five for a match page, from the safest to the riskiest. The result pick has its own box. */
export function matchTips(f: Forecast, home: string, away: string): Tip[] {
  const all = allTips(f, home, away);
  const best = (list: Tip[]) => list.sort((x, y) => y.pct - x.pct)[0];
  const by = (...ids: string[]) => all.filter((t) => ids.includes(t.id));
  const outsider = f.chances[0] < f.chances[2] ? "home" : "away";
  return [best(by("home-draw", "away-draw")), best(by("over15", "under35")), best(by("over25", "under25")), ...by("both", outsider, "score")]
    .sort((x, y) => y.pct - x.pct);
}

export type Pick<M> = { match: M; tip: Tip };

/**
 * A few low-risk and a few high-risk picks over several matches. Spreads them
 * over different matches and different kinds before it repeats one.
 */
export function choosePicks<M extends { id: string }>(list: { match: M; tips: Tip[] }[], each: number): Pick<M>[] {
  const used = new Set<string>();
  const take = (options: Pick<M>[], better: (a: Tip, b: Tip) => number) => {
    const out: Pick<M>[] = [];
    const kinds = new Map<string, number>();
    while (out.length < each) {
      const cost = (p: Pick<M>) => (used.has(p.match.id) ? 2 : 0) + (kinds.get(p.tip.kind) ?? 0);
      const next = options.filter((o) => !out.includes(o)).sort((a, b) => cost(a) - cost(b) || better(a.tip, b.tip))[0];
      if (!next) break;
      out.push(next);
      used.add(next.match.id);
      kinds.set(next.tip.kind, (kinds.get(next.tip.kind) ?? 0) + 1);
    }
    return out;
  };
  const options = list.flatMap(({ match, tips }) => tips.map((tip) => ({ match, tip })));
  // Nearly certain things say nothing, and neither does a one-in-twenty shot.
  const low = take(options.filter((o) => o.tip.risk === "low" && o.tip.pct <= 85), (a, b) => b.pct - a.pct);
  const high = take(options.filter((o) => o.tip.risk === "high" && o.tip.pct >= 8 && o.tip.kind !== "both" && o.tip.kind !== "goals"), (a, b) => b.pct - a.pct);
  return [...low, ...high];
}
