import { db } from "@/lib/db";
import { feedState } from "@/lib/db/schema";
import { deleteSampleContent, setUpFeed, updateFeedNow } from "@/lib/actions/feed";
import { LEAGUES } from "@/lib/feed/config";
import { findSamples, isSetUp } from "@/lib/feed/setup";
import { formatKickoff } from "@/lib/utils";
import { SubmitButton } from "@/components/admin/SubmitButton";

export const metadata = { title: "Live scores" };
export const maxDuration = 300; // the first load asks for about 230 teams

export default async function AdminFeedPage() {
  if (!(await isSetUp())) {
    return (
      <div className="max-w-2xl">
        <h1 className="mb-3 text-2xl font-black">Live scores</h1>
        <p className="mb-5 text-muted">
          One press sets everything up: visitor counting, real matches with live scores, club logos, and the news prepared for
          30 December. It only adds things and deletes nothing. It takes one or two minutes.
        </p>
        <form action={setUpFeed}>
          <SubmitButton busy="Setting up, please wait…">Set up</SubmitButton>
        </form>
      </div>
    );
  }

  const [state, samples] = await Promise.all([db.select().from(feedState), findSamples()]);
  const ran = new Map(state.map((s) => [s.key, s.ranAt]));
  const count = samples.matches.length + samples.articles.length;

  return (
    <div className="max-w-2xl">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-black">Live scores</h1>
        <form action={updateFeedNow}>
          <SubmitButton busy="Updating…">Update now</SubmitButton>
        </form>
      </div>
      <p className="mb-6 text-muted">
        Scores update by themselves about once a minute while people are on the site. Fixtures update every few hours.
      </p>

      <div className="mb-8 overflow-hidden rounded-xl border border-border bg-surface">
        {LEAGUES.map((l) => (
          <p key={l.slug} className="flex justify-between gap-3 border-b border-border px-4 py-3 text-sm last:border-0">
            <span>{l.name}</span>
            <span className="text-muted">
              {ran.has(l.slug) ? formatKickoff(ran.get(l.slug)!, { timeZone: "Asia/Tbilisi" }) : "Not loaded yet"}
            </span>
          </p>
        ))}
      </div>

      {count > 0 && (
        <form action={deleteSampleContent} className="rounded-xl border border-border bg-surface p-4">
          <h2 className="font-bold">Old sample content</h2>
          <p className="mt-1 text-sm text-muted">
            These were on the site before real matches were added. Untick anything you want to keep. Votes on a deleted match are deleted too.
          </p>
          <ul className="my-4 space-y-2 text-sm">
            {samples.matches.map((m) => (
              <li key={m.id}>
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="match" value={m.id} defaultChecked />
                  Match: {m.homeTeam.name} vs {m.awayTeam.name}, {formatKickoff(m.kickoffAt)}
                </label>
              </li>
            ))}
            {samples.articles.map((a) => (
              <li key={a.id}>
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="article" value={a.id} defaultChecked />
                  Article: {a.title}
                </label>
              </li>
            ))}
          </ul>
          <label className="mb-4 flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" name="confirm" required /> I understand this cannot be undone
          </label>
          <SubmitButton busy="Deleting…" danger>Delete the ticked items</SubmitButton>
        </form>
      )}
    </div>
  );
}
