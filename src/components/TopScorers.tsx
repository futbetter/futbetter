import Link from "next/link";
import { SectionTitle } from "@/components/SectionTitle";
import type { Scorer } from "@/lib/feed/details";

export function TopScorers({ scorers }: { scorers: Scorer[] }) {
  if (!scorers.length) return null;
  return (
    <section>
      <SectionTitle>Top scorers</SectionTitle>
      <ol className="overflow-hidden rounded-xl border border-border bg-surface">
        {scorers.map((s, i) => (
          <li key={`${s.name}-${s.teamSlug}`} className="flex items-center gap-3 border-b border-border px-4 py-2.5 text-sm last:border-0">
            <span className="w-5 text-center font-black text-muted">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{s.name}</span>
              <Link href={`/team/${s.teamSlug}`} className="text-xs text-muted hover:text-brand">
                {s.team}
              </Link>
            </span>
            <span className="text-right">
              <span className="font-black">{s.goals}</span>
              <span className="block text-xs text-muted">{s.goals === 1 ? "goal" : "goals"}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
