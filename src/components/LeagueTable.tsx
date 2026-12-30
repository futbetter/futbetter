import Link from "next/link";
import type { TableRow } from "@/lib/feed/details";
import { TeamBadge } from "./TeamBadge";

const zoneColor = (zone: string) =>
  /relegat/i.test(zone) ? "#ef4444" : /champions league|championship/i.test(zone) ? "#22e06b" : /europa/i.test(zone) ? "#3b82f6" : "#f5b82e";

/** A league table, or only a few rows of it. */
export function LeagueTable({ rows, highlight = [] }: { rows: TableRow[]; highlight?: string[] }) {
  const zones = [...new Set(rows.flatMap((r) => r.zone ?? []))];
  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-surface-2 text-xs text-muted">
            <tr>
              <th scope="col" className="w-10 py-2 text-center font-semibold">#</th>
              <th scope="col" className="py-2 text-left font-semibold">Team</th>
              <Head label="Played" short="P" />
              <Head label="Won" short="W" wide />
              <Head label="Drawn" short="D" wide />
              <Head label="Lost" short="L" wide />
              <Head label="Goals" short="Goals" wide />
              <Head label="Goal difference" short="+/-" />
              <Head label="Points" short="Pts" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug} className={`border-t border-border ${highlight.includes(r.slug) ? "bg-brand/10" : "hover:bg-surface-2"}`}>
                <td className="py-2 text-center font-bold" style={{ boxShadow: r.zone ? `inset 3px 0 0 ${zoneColor(r.zone)}` : undefined }}>
                  {r.pos}
                </td>
                <td className="py-2 pr-2">
                  <Link href={`/team/${r.slug}`} className="flex items-center gap-2 font-semibold hover:text-brand">
                    <TeamBadge name={r.name} logoUrl={r.logo} size={24} />
                    <span className="line-clamp-1">{r.name}</span>
                  </Link>
                </td>
                <Cell>{r.p}</Cell>
                <Cell wide>{r.w}</Cell>
                <Cell wide>{r.d}</Cell>
                <Cell wide>{r.l}</Cell>
                <Cell wide>
                  {r.gf}:{r.ga}
                </Cell>
                <Cell>{r.gf - r.ga > 0 ? `+${r.gf - r.ga}` : r.gf - r.ga}</Cell>
                <td className="px-2 py-2 text-center font-black sm:px-3">{r.pts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {zones.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {zones.map((z) => (
            <li key={z} className="flex items-center gap-1.5">
              <span className="h-2.5 w-1 rounded-full" style={{ background: zoneColor(z) }} /> {z}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Head({ label, short, wide }: { label: string; short: string; wide?: boolean }) {
  return (
    <th scope="col" className={`px-2 py-2 text-center font-semibold sm:px-3 ${wide ? "hidden sm:table-cell" : ""}`}>
      <abbr title={label} className="no-underline">
        {short}
      </abbr>
    </th>
  );
}

function Cell({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return <td className={`px-2 py-2 text-center text-muted sm:px-3 ${wide ? "hidden sm:table-cell" : ""}`}>{children}</td>;
}
