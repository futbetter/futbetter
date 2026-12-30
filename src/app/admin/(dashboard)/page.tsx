import Link from "next/link";
import { ChevronRight, CircleCheck, Plus } from "lucide-react";
import { getDashboardStats, getMostViewedArticles, getRecentAuditLogs } from "@/lib/admin-queries";
import { getAllMatches, getUpcomingMatches } from "@/lib/queries";
import { isSetUp } from "@/lib/feed/setup";
import { getVisitorStats } from "@/lib/visitor-queries";
import { formatKickoff, isAwaitingResult } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default async function AdminDashboardPage() {
  const [stats, matches, upcoming, topArticles, recentLogs, visitors, feedReady] = await Promise.all([
    getDashboardStats(),
    getAllMatches(),
    getUpcomingMatches(60),
    getMostViewedArticles(5),
    getRecentAuditLogs(6),
    getVisitorStats().catch(() => null), // its table may not exist yet
    isSetUp(),
  ]);

  const awaiting = matches.filter(isAwaitingResult).length;
  const today = visitors?.days.at(-1)?.visitors;
  const week = visitors?.days.slice(-7).reduce((n, d) => n + d.visitors, 0);

  const todo = [
    !feedReady && { href: "/admin/feed", text: "Finish the setup: live scores, real matches, logos and news" },
    awaiting > 0 && { href: "/admin/matches", text: `${plural(awaiting, "match", "matches")} finished, but the result is not entered` },
    upcoming.length === 0 && { href: "/admin/matches/new", text: "There are no upcoming matches on the site" },
    (stats.daysSinceArticle === null || stats.daysSinceArticle > 7) && {
      href: "/admin/articles/new",
      text: stats.daysSinceArticle === null ? "No article has been published yet" : `The last article is ${stats.daysSinceArticle} days old`,
    },
    stats.pendingComments > 0 && { href: "/admin/moderation", text: `${plural(stats.pendingComments, "comment")} waiting for approval` },
    stats.openReports > 0 && { href: "/admin/moderation", text: `${plural(stats.openReports, "report")} to check` },
  ].filter((t) => !!t);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">Dashboard</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/matches/new" className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-black hover:bg-brand-dark">
            <Plus size={16} /> New match
          </Link>
          <Link href="/admin/articles/new" className="flex items-center gap-1.5 rounded-lg border border-border-strong px-4 py-2 text-sm font-bold hover:bg-surface">
            <Plus size={16} /> New article
          </Link>
          <Link href="/admin/articles/new?type=ANALYSIS" className="flex items-center gap-1.5 rounded-lg border border-border-strong px-4 py-2 text-sm font-bold hover:bg-surface">
            <Plus size={16} /> New analysis
          </Link>
          <Link href="/admin/ads/new" className="flex items-center gap-1.5 rounded-lg border border-border-strong px-4 py-2 text-sm font-bold hover:bg-surface">
            <Plus size={16} /> New ad
          </Link>
          <Link href="/admin/partners/new" className="flex items-center gap-1.5 rounded-lg border border-border-strong px-4 py-2 text-sm font-bold hover:bg-surface">
            <Plus size={16} /> New partner
          </Link>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 font-bold">What needs doing</h2>
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          {todo.map((t) => (
            <Link key={t.text} href={t.href} className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 text-sm last:border-0 hover:bg-surface-2">
              <span className="flex items-center gap-3">
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" /> {t.text}
              </span>
              <ChevronRight size={16} className="shrink-0 text-muted" />
            </Link>
          ))}
          {todo.length === 0 && (
            <p className="flex items-center gap-2 px-4 py-3 text-sm">
              <CircleCheck size={16} className="text-brand" /> Everything is up to date.
            </p>
          )}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-bold">People</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile href="/admin/visitors" label="Visitors today" value={today ?? "–"} note={visitors ? undefined : "Counting is not set up yet"} />
          <Tile href="/admin/visitors" label="Visitors, last 7 days" value={week ?? "–"} />
          <Tile href="/admin/users" label="Registered fans" value={stats.members} note={`${stats.newMembers} new in 7 days`} />
          <Tile href="/admin/matches" label="Votes" value={stats.votes} />
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-bold">Content</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile href="/admin/articles" label="Articles" value={stats.articles} />
          <Tile href="/admin/matches" label="Matches" value={stats.matches} />
          <Tile href="/admin/users" label="Correct predictions" value={stats.accuracy === null ? "–" : `${stats.accuracy}%`} note="All fans together" />
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-1 font-bold">Advertising, all time</h2>
        <p className="mb-3 text-sm text-muted">Older numbers also include bots and your own visits. New ones do not.</p>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile href="/admin/ads" label="Times an ad was shown" value={stats.adViews} />
          <Tile href="/admin/ads" label="Ad clicks" value={stats.adClicks} />
          <Tile href="/admin/partners" label="Partner link clicks" value={stats.partnerClicks} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 font-bold">Most read articles</h2>
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            {topArticles.map((a) => (
              <Link key={a.id} href={`/admin/articles/${a.id}`} className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 text-sm last:border-0 hover:bg-surface-2">
                <span className="line-clamp-1">{a.title}</span>
                <span className="shrink-0 text-muted">{plural(a.viewCount, "view")}</span>
              </Link>
            ))}
            {topArticles.length === 0 && <p className="px-4 py-3 text-sm text-muted">No articles yet.</p>}
          </div>
        </section>

        <section>
          <h2 className="mb-3 font-bold">Latest changes</h2>
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            {recentLogs.map((log) => (
              <p key={log.id} className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 text-sm last:border-0">
                <span className="line-clamp-1">
                  {log.adminName ?? "System"}: {log.action.toLowerCase().replace(/_/g, " ")} {log.entityType.replace(/_/g, " ")}
                </span>
                <span className="shrink-0 text-muted">{formatKickoff(new Date(log.createdAt), { timeZone: "Asia/Tbilisi" })}</span>
              </p>
            ))}
            {recentLogs.length === 0 && <p className="px-4 py-3 text-sm text-muted">No changes yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}

function Tile({ href, label, value, note }: { href: string; label: string; value: string | number; note?: string }) {
  return (
    <Link href={href} className="rounded-xl border border-border bg-surface p-4 hover:border-border-strong">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-black">{typeof value === "number" ? value.toLocaleString("en-US") : value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </Link>
  );
}
