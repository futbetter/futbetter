import type { Incident, Lineup, MatchDetails, Stat } from "@/lib/feed/details";

export function MatchStats({ stats, home, away }: { stats: Stat[]; home: string; away: string }) {
  const list = stats.filter((s) => s.home + s.away > 0);
  if (!list.length) return null;
  return (
    <div className="card p-5">
      <div className="mb-4 flex justify-between gap-4 text-sm font-bold">
        <span>{home}</span>
        <span className="text-right">{away}</span>
      </div>
      <ul className="space-y-4">
        {list.map((s) => {
          const share = (100 * s.home) / (s.home + s.away);
          return (
            <li key={s.label}>
              <div className="mb-1.5 grid grid-cols-[1fr_auto_1fr] items-baseline gap-2 text-sm">
                <span className="font-black tabular-nums">{s.home}{s.suffix}</span>
                <span className="text-xs text-muted">{s.label}</span>
                <span className="text-right font-black tabular-nums">{s.away}{s.suffix}</span>
              </div>
              <div className="flex h-1.5 gap-1">
                <span className="rounded-full bg-brand" style={{ width: `${share}%` }} />
                <span className="flex-1 rounded-full bg-accent-away" />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const ICON: Record<Incident["kind"], string> = { goal: "⚽", penalty: "⚽", "own goal": "⚽", yellow: "🟨", red: "🟥", sub: "🔁" };
const WORD: Record<Incident["kind"], string> = {
  goal: "Goal", penalty: "Penalty goal", "own goal": "Own goal", yellow: "Yellow card", red: "Red card", sub: "Substitution",
};

/** Home events on the left, away events on the right. */
export function Timeline({ incidents, halfTime }: { incidents: Incident[]; halfTime: MatchDetails["halfTime"] }) {
  const rows = [...incidents].sort((a, b) => a.minute - b.minute);
  const second = rows.findIndex((r) => r.minute > 45);
  return (
    <ol className="card space-y-2.5 p-5 text-sm">
      {rows.map((i, n) => (
        <li key={n}>
          {halfTime && n === second && (
            <p className="mb-2.5 border-y border-border py-1.5 text-center text-xs font-bold text-muted">
              Half time {halfTime[0]}-{halfTime[1]}
            </p>
          )}
          <div className={`flex items-center gap-2.5 ${i.side === "away" ? "flex-row-reverse text-right" : ""}`}>
            <span className="w-9 shrink-0 rounded-md bg-surface-2 py-1 text-center text-xs font-bold tabular-nums text-muted">{i.minute}&apos;</span>
            <span role="img" aria-label={WORD[i.kind]}>{ICON[i.kind]}</span>
            <span className={i.kind === "goal" || i.kind === "penalty" || i.kind === "own goal" ? "font-bold" : ""}>
              {i.kind === "sub" ? (
                <>
                  {i.playerIn ?? "New player"} <span className="text-muted">for {i.playerOut ?? "a teammate"}</span>
                </>
              ) : (
                (i.player ?? WORD[i.kind])
              )}
              {i.kind === "penalty" && <span className="font-normal text-muted"> (penalty)</span>}
              {i.kind === "own goal" && <span className="font-normal text-muted"> (own goal)</span>}
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Lineups({ lineups, home, away }: { lineups: NonNullable<MatchDetails["lineups"]>; home: string; away: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <LineupCard team={home} lineup={lineups.home} />
      <LineupCard team={away} lineup={lineups.away} />
    </div>
  );
}

function LineupCard({ team, lineup }: { team: string; lineup: Lineup }) {
  return (
    <div className="card p-4 text-sm">
      <p className="mb-3 flex justify-between gap-2 font-bold">
        {team} {lineup.formation && <span className="tabular-nums text-muted">{lineup.formation}</span>}
      </p>
      <ol className="space-y-1.5">
        {lineup.xi.map((p) => (
          <li key={`${p.number}-${p.name}`} className="flex gap-3">
            <span className="w-6 text-right font-bold tabular-nums text-muted">{p.number ?? ""}</span> {p.name}
          </li>
        ))}
      </ol>
      {lineup.subs.length > 0 && (
        <p className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-muted">
          <span className="font-bold">Bench:</span> {lineup.subs.map((p) => p.name).join(", ")}
        </p>
      )}
    </div>
  );
}
