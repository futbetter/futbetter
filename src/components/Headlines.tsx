import { getHeadlines } from "@/lib/headlines";
import { ExternalLink } from "lucide-react";
import { PageRefresher } from "./PageRefresher";

/** The newest stories from ESPN, linked to the source. */
export async function Headlines({ limit, className = "" }: { limit: number; className?: string }) {
  const list = await getHeadlines(limit);
  if (!list.length) return null;
  return (
    <section className={className}>
      <PageRefresher everyMs={120_000} />
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-black">Just in</h2>
        <span className="text-sm text-muted">Headlines from ESPN</span>
      </div>
      <ul className="overflow-hidden rounded-xl border border-border bg-surface">
        {list.map((h) => (
          <li key={h.url} className="border-b border-border last:border-0">
            <a href={h.url} target="_blank" rel="noopener" className="flex items-center gap-4 px-4 py-3 hover:bg-surface-2">
              <span className="w-16 shrink-0 text-sm text-muted">
                <time dateTime={h.at}>{h.ago}</time>
              </span>
              <span className="flex-1 font-semibold">{h.title}</span>
              <ExternalLink size={14} className="shrink-0 text-muted" aria-label="Opens ESPN" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
