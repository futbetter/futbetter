import { getTopMatches } from "@/lib/queries";
import { STAKE_URL } from "@/lib/stake-banner";
import { KickoffTime } from "./KickoffTime";
import { TeamBadge } from "./TeamBadge";

/** The banner itself, with the top matches of the day. Same look as BANNER, which the admin shows and edits. */
export async function StakeAd() {
  const matches = await getTopMatches(3);
  return (
    <div className={`stake-ad ${matches.length ? "stake-ad-games" : ""}`}>
      <div className="stake-ad-in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="stake-ad-ball" src="/ads/ball.webp" alt="" width={560} height={560} />
        <div className="stake-ad-text">
          <span className="stake-ad-name">Stake</span>
          <strong className="stake-ad-title">
            Back your team <em>on Stake</em>
          </strong>
          <span className="stake-ad-sub">Football betting, before the match and live.</span>
          <span className="stake-ad-btn">Bet now</span>
          <small className="stake-ad-note">18+. Only where betting is legal. Please gamble responsibly.</small>
        </div>
        {matches.length > 0 && (
          <div className="stake-ad-list">
            <span className="stake-ad-head">Top matches</span>
            {matches.map((m) => (
              <div key={m.id} className="stake-ad-game">
                <span className="stake-ad-crests">
                  <TeamBadge name={m.homeTeam.name} logoUrl={m.homeTeam.logoUrl} size={30} />
                  <TeamBadge name={m.awayTeam.name} logoUrl={m.awayTeam.logoUrl} size={30} />
                </span>
                <span className="stake-ad-names">
                  <b>
                    {m.homeTeam.name} v {m.awayTeam.name}
                  </b>
                  {m.status === "LIVE" ? (
                    <i>
                      Live now, {m.homeScore ?? 0}-{m.awayScore ?? 0}
                    </i>
                  ) : (
                    <KickoffTime date={m.kickoffAt.toISOString()} />
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** The same Stake banner as in the ad slots, for places that always show it. */
export function StakeBanner() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-2">
      <a href={STAKE_URL} target="_blank" rel="noopener sponsored" className="block">
        <StakeAd />
      </a>
      <p className="px-2 py-1 text-center text-[9px] uppercase tracking-wider text-muted">Advertisement</p>
    </div>
  );
}
