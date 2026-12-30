import { and, eq, like, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { adSlots } from "@/lib/db/schema";

const code = "bo4ixMU7";
export const STAKE_URL = `https://stake.com/?c=${code}`;

// In Stake's colours, but our own drawing: no copied logo, and no promises we can't check.
// The styles are in globals.css under .stake-ad, so it fits any slot it is put in.
const BANNER = `<div class="stake-ad">
  <div class="stake-ad-in">
    <img class="stake-ad-ball" src="/ads/ball.webp" alt="" width="560" height="560">
    <div class="stake-ad-text">
      <span class="stake-ad-name">Stake</span>
      <strong class="stake-ad-title">Back your team <em>on Stake</em></strong>
      <span class="stake-ad-sub">Football betting, before the match and live.</span>
      <span class="stake-ad-btn">Bet now</span>
      <small class="stake-ad-note">18+. Only where betting is legal. Please gamble responsibly.</small>
    </div>
  </div>
</div>`;

/** Replaces the earlier Stake banners. One changed by hand in the admin stays as it is. */
export async function updateStakeBanner() {
  await db
    .update(adSlots)
    .set({ html: BANNER, url: STAKE_URL })
    .where(
      and(
        eq(adSlots.url, STAKE_URL),
        like(adSlots.html, `%${code}%`),
        or(like(adSlots.html, "%Official Partner%"), like(adSlots.html, "%Sign up with code%"))
      )
    );
}
