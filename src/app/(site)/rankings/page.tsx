import type { Metadata } from "next";
import Link from "next/link";
import { Trophy, Flame } from "lucide-react";
import { getLeaderboard, getStreakLeaderboard } from "@/lib/queries";
import { LEAGUES } from "@/lib/feed/config";
import { getLeague } from "@/lib/feed/details";
import { LeagueTable } from "@/components/LeagueTable";
import { TopScorers } from "@/components/TopScorers";
import { accuracy } from "@/lib/utils";

export const metadata: Metadata = {
  title: "League Tables and Rankings",
  description: "League tables and top scorers of the biggest football leagues, and the best predictors of the FutBetter community.",
};

export default async function RankingsPage({ searchParams }: { searchParams: Promise<{ league?: string | string[] }> }) {
  const { league: wanted } = await searchParams;
  const chosen = LEAGUES.find((l) => l.local === wanted) ?? LEAGUES.find((l) => l.local === "premier-league")!;
  const [byAccuracy, byStreak, league] = await Promise.all([getLeaderboard(20), getStreakLeaderboard(20), getLeague(chosen.local)]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-4 text-3xl font-black">Tables</h1>
      <nav aria-label="Leagues" className="mb-6 flex flex-wrap gap-2">
        {LEAGUES.map((l) => (
          <Link key={l.local} href={`/rankings?league=${l.local}`} aria-current={l === chosen ? "page" : undefined} className={`tag transition ${l === chosen ? "tag-brand" : "hover:border-brand/50 hover:text-brand"}`}>
            {l.name}
          </Link>
        ))}
      </nav>
      {league ? (
        <div className="mb-14 grid items-start gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <h2 className="text-xl font-black">{chosen.name}</h2>
            {league.groups.map((g) => (
              <div key={g.name}>
                {g.name && <h3 className="mb-2 font-bold">{g.name}</h3>}
                <LeagueTable rows={g.rows} />
              </div>
            ))}
          </div>
          <TopScorers scorers={league.scorers} />
        </div>
      ) : (
        <p className="mb-14 rounded-xl border border-border bg-surface p-6 text-muted">This table is being loaded. Please come back in a minute.</p>
      )}

      <h2 className="mb-2 text-2xl font-black">Best predictors</h2>
      <p className="mb-8 text-sm text-muted">
        Vote on matches and see how often you are right. You need at least 5 predictions to appear here.
      </p>

      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h3 className="mb-4 flex items-center gap-2 text-lg font-bold">
            <Trophy size={18} className="text-brand" /> Most Accurate
          </h3>
          <ol className="space-y-2">
            {byAccuracy.map((u, i) => (
              <li key={u.id}>
                <Link
                  href={`/profile/${u.username ?? u.id}`}
                  className="card card-hover flex items-center justify-between px-3 py-2.5"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-5 text-center font-black text-muted">{i + 1}</span>
                    <span className="font-semibold">{u.name}</span>
                  </span>
                  <span className="text-sm font-bold text-brand">
                    {accuracy(u.correctPredictions, u.totalPredictions)}%
                  </span>
                </Link>
              </li>
            ))}
            {byAccuracy.length === 0 && <p className="text-sm text-muted">Nobody has 5 predictions yet.</p>}
          </ol>
        </section>

        <section>
          <h3 className="mb-4 flex items-center gap-2 text-lg font-bold">
            <Flame size={18} className="text-brand" /> Best Streaks
          </h3>
          <ol className="space-y-2">
            {byStreak.map((u, i) => (
              <li key={u.id}>
                <Link
                  href={`/profile/${u.username ?? u.id}`}
                  className="card card-hover flex items-center justify-between px-3 py-2.5"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-5 text-center font-black text-muted">{i + 1}</span>
                    <span className="font-semibold">{u.name}</span>
                  </span>
                  <span className="text-sm font-bold text-brand">{u.bestStreak} 🔥</span>
                </Link>
              </li>
            ))}
            {byStreak.length === 0 && <p className="text-sm text-muted">No winning streaks yet.</p>}
          </ol>
        </section>
      </div>
    </div>
  );
}
