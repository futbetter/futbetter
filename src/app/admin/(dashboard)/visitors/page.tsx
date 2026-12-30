import Link from "next/link";
import { getVisitorStats } from "@/lib/visitor-queries";

export const metadata = { title: "Visitors" };

type Row = { label: string | null; visitors: number; views: number };

const shortDay = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

const countryName = (code: string | null) => {
  if (!code) return "Unknown";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

export default async function AdminVisitorsPage() {
  let stats;
  try {
    stats = await getVisitorStats();
  } catch (e) {
    console.error("[visitors] could not load:", e);
    return (
      <div>
        <h1 className="mb-6 text-2xl font-black">Visitors</h1>
        <p className="rounded-xl border border-border bg-surface p-5 text-sm">
          Visitor numbers could not be loaded. If this page is new, run the SQL in <code>drizzle/0002_page_visits.sql</code> once to create
          its table.
        </p>
      </div>
    );
  }

  const { online, days, pages, sources, countries, devices, people } = stats;
  const today = days[days.length - 1];
  const sum = (list: typeof days, key: "visitors" | "views") => list.reduce((n, d) => n + d[key], 0);
  const max = Math.max(1, ...days.map((d) => d.visitors));

  return (
    <div>
      <h1 className="mb-1 text-2xl font-black">Visitors</h1>
      <p className="mb-6 text-sm text-muted">
        Days follow Tbilisi time. Staff and bots are not counted. Someone who comes on two days counts once on each day.
      </p>

      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="On the site now" value={online} />
        <Tile label="Visitors today" value={today.visitors} note={`${today.views} page views`} />
        <Tile label="Last 7 days" value={sum(days.slice(-7), "visitors")} note={`${sum(days.slice(-7), "views")} page views`} />
        <Tile label="Last 30 days" value={sum(days, "visitors")} note={`${sum(days, "views")} page views`} />
      </div>

      <section className="mb-8 rounded-xl border border-border bg-surface p-5">
        <h2 className="mb-4 text-sm font-bold">Visitors per day</h2>
        <div className="flex h-40 items-end gap-1">
          {days.map((d) => (
            <div key={d.day} className="flex h-full flex-1 items-end" title={`${shortDay(d.day)}: ${d.visitors} visitors, ${d.views} views`}>
              <div
                className={`w-full rounded-t ${d.visitors ? "bg-brand" : "bg-surface-2"}`}
                style={{ height: d.visitors ? `${Math.max(4, (d.visitors / max) * 100)}%` : "2px" }}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted">
          <span>{shortDay(days[0].day)}</span>
          <span>Highest day: {sum(days, "visitors") ? max : 0}</span>
          <span>Today</span>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-bold">Signed-in people, last 30 days</h2>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-surface-2 text-xs text-muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Telegram</th>
                <th className="px-4 py-3">Last visit</th>
                <th className="px-4 py-3 text-right">Page views</th>
              </tr>
            </thead>
            <tbody>
              {people.map((p) => (
                <tr key={p.id} className="border-t border-border bg-surface">
                  <td className="px-4 py-3 font-medium">
                    {p.username ? (
                      <Link href={`/profile/${p.username}`} className="hover:text-brand">{p.name ?? p.username}</Link>
                    ) : (
                      p.name
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted">{p.telegram ? `@${p.telegram}` : "None"}</td>
                  <td className="px-4 py-3 text-muted">
                    {new Date(p.lastSeen).toLocaleString("en-GB", {
                      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tbilisi",
                    })}
                  </td>
                  <td className="px-4 py-3 text-right">{p.views}</td>
                </tr>
              ))}
              {people.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-muted">Nobody has visited while signed in yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <TopList title="Pages" rows={pages} name={(l) => l ?? ""} />
        <TopList title="Where they came from" rows={sources} name={(l) => l ?? "Direct or unknown"} />
        <TopList title="Countries" rows={countries} name={countryName} />
        <TopList title="Devices" rows={devices} name={(l) => (l ? l[0].toUpperCase() + l.slice(1) : "")} />
      </div>
    </div>
  );
}

function Tile({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-black">{value.toLocaleString("en-GB")}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

function TopList({ title, rows, name }: { title: string; rows: Row[]; name: (label: string | null) => string }) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-bold">{title}, last 30 days</h2>
      <div className="overflow-hidden rounded-xl border border-border">
        {rows.map((r) => (
          <div key={r.label ?? "none"} className="flex justify-between gap-4 border-b border-border bg-surface px-4 py-3 text-sm last:border-0">
            <span className="truncate">{name(r.label)}</span>
            <span className="shrink-0 text-muted">{r.visitors} {r.visitors === 1 ? "visitor" : "visitors"}</span>
          </div>
        ))}
        {rows.length === 0 && <p className="bg-surface px-4 py-6 text-center text-sm text-muted">No visits yet.</p>}
      </div>
    </section>
  );
}
