import type { Metadata } from "next";
import Link from "next/link";
import { getUpcomingMatches } from "@/lib/queries";
import { MatchCard } from "@/components/MatchCard";
import { MatchTabs } from "@/components/MatchTabs";
import { LiveRefresher } from "@/components/LiveRefresher";

export const metadata: Metadata = {
  title: "Matches",
  description: "Upcoming football matches with FutBetter predictions and community voting.",
};

export default async function MatchesPage() {
  const upcoming = await getUpcomingMatches(60);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <LiveRefresher active={upcoming.some((m) => m.status === "LIVE")} />
      <h1 className="mb-4 text-3xl font-black">Matches</h1>
      <MatchTabs current="/matches" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {upcoming.map((m) => (
          <MatchCard key={m.id} match={{ ...m, competitionName: m.competition?.name, kickoffAt: m.kickoffAt.toString() }} />
        ))}
        {upcoming.length === 0 && (
          <p className="col-span-full text-muted">
            No upcoming matches right now.{" "}
            <Link href="/results" className="font-semibold text-brand hover:underline">See the latest results</Link>
          </p>
        )}
      </div>
    </div>
  );
}
