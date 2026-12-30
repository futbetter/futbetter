import Link from "next/link";
import { ShieldCheck, Flame, Gauge } from "lucide-react";
import type { getPicks } from "@/lib/queries";
import { RISK_TEXT, type Risk, type Tip } from "@/lib/tips";
import { KickoffTime } from "./KickoffTime";
import { TeamBadge } from "./TeamBadge";

const LOOK: Record<Risk, { text: string; bar: string; border: string; Icon: typeof Flame }> = {
  low: { text: "text-brand", bar: "bg-brand", border: "border-l-brand", Icon: ShieldCheck },
  medium: { text: "text-gold", bar: "bg-gold", border: "border-l-gold", Icon: Gauge },
  high: { text: "text-live", bar: "bg-live", border: "border-l-live", Icon: Flame },
};

function RiskLabel({ risk }: { risk: Risk }) {
  const { text, Icon } = LOOK[risk];
  return (
    <span className={`flex items-center gap-1.5 text-xs font-bold ${text}`}>
      <Icon size={14} aria-hidden /> {RISK_TEXT[risk]}
    </span>
  );
}

function Chance({ pct, risk }: { pct: number; risk: Risk }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
      <div className={`h-full rounded-full ${LOOK[risk].bar}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

const WARNING = "The percentage is how likely our simple model thinks it is. It does not know about injuries, and low risk does not mean safe.";

/** Picks from several matches, for the home and About pages. */
export function PickCards({ picks, columns = "sm:grid-cols-2 lg:grid-cols-3" }: { picks: Awaited<ReturnType<typeof getPicks>>; columns?: string }) {
  return (
    <>
      <div className={`grid gap-4 ${columns}`}>
        {picks.map(({ match: m, tip }) => (
          <Link key={`${m.id}-${tip.id}`} href={`/match/${m.slug}`} className={`group block rounded-xl border border-l-4 border-border bg-surface p-4 transition hover:bg-surface-2 ${LOOK[tip.risk].border}`}>
            <div className="flex items-center justify-between gap-3">
              <RiskLabel risk={tip.risk} />
              <span className="text-xs text-muted">{m.competition?.name}</span>
            </div>
            <div className="mb-3 mt-3 flex items-end justify-between gap-3">
              <p className="text-lg font-black leading-tight">{tip.label}</p>
              <span className={`shrink-0 text-2xl font-black leading-none tabular-nums ${LOOK[tip.risk].text}`}>{tip.pct}%</span>
            </div>
            <Chance pct={tip.pct} risk={tip.risk} />
            <div className="mt-3 flex items-center gap-2 text-xs text-muted">
              <TeamBadge name={m.homeTeam.name} logoUrl={m.homeTeam.logoUrl} size={22} />
              <TeamBadge name={m.awayTeam.name} logoUrl={m.awayTeam.logoUrl} size={22} />
              <span className="min-w-0 flex-1 font-semibold text-foreground group-hover:text-brand">
                {m.homeTeam.name} v {m.awayTeam.name}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted">
              <KickoffTime date={m.kickoffAt.toISOString()} />
            </p>
          </Link>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">{WARNING}</p>
    </>
  );
}

/** All picks of one match. After the match, each shows whether it was right. */
export function TipList({ tips, score }: { tips: Tip[]; score: [number, number] | null }) {
  return (
    <div className="card p-4">
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">More predictions</p>
      <ul className="space-y-3.5">
        {tips.map((t) => (
          <li key={t.id}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <span className="font-bold">{t.label}</span>
              <span className={`font-black tabular-nums ${LOOK[t.risk].text}`}>{t.pct}%</span>
            </div>
            <Chance pct={t.pct} risk={t.risk} />
            <div className="mt-1.5 flex justify-between">
              <RiskLabel risk={t.risk} />
              {score && (
                <span className={`text-xs font-bold ${t.right(...score) ? "text-brand" : "text-muted"}`}>{t.right(...score) ? "Right" : "Wrong"}</span>
              )}
            </div>
          </li>
        ))}
      </ul>
      {!score && <p className="mt-4 text-xs text-muted">{WARNING}</p>}
    </div>
  );
}
