import { getTopMatches } from "@/lib/queries";
import { STAKE_URL } from "@/lib/stake-banner";
import { KickoffTime } from "./KickoffTime";
import { MatchRotator } from "./MatchRotator";
import { TeamBadge } from "./TeamBadge";

/** A low strip with the top matches of the day, one at a time. Replaces BANNER, which is what the admin stores. */
export async function StakeAd() {
  const matches = await getTopMatches(5);
  const slides = matches.map((m) => (
    <span key={m.id} className="stake-strip-game">
      <span className="stake-strip-crests">
        <TeamBadge name={m.homeTeam.name} logoUrl={m.homeTeam.logoUrl} size={34} />
        <TeamBadge name={m.awayTeam.name} logoUrl={m.awayTeam.logoUrl} size={34} />
      </span>
      <span className="stake-strip-names">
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
    </span>
  ));

  return (
    <span className="stake-strip">
      <span className="stake-strip-in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="stake-strip-ball" src="/ads/ball.webp" alt="" width={560} height={560} />
        <span className="stake-strip-name">Stake</span>
        <span className="stake-strip-line">
          Back your team <em>on Stake</em>
        </span>
        {slides.length > 0 ? (
          <MatchRotator slides={slides} />
        ) : (
          <span className="stake-strip-slides">
            <b>Football betting, before the match and live.</b>
          </span>
        )}
        <span className="stake-strip-btn">Bet now</span>
        <small className="stake-strip-note">Advertisement. 18+. <span>Only where betting is legal. </span>Please gamble responsibly.</small>
      </span>
    </span>
  );
}

/** The same Stake banner as in the ad slots, for places that always show it. */
export function StakeBanner() {
  return (
    <a href={STAKE_URL} target="_blank" rel="noopener sponsored" className="block overflow-hidden rounded-xl border border-border">
      <StakeAd />
    </a>
  );
}
