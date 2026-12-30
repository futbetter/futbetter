import { and, eq, like } from "drizzle-orm";
import { db } from "@/lib/db";
import { adSlots } from "@/lib/db/schema";

const code = "bo4ixMU7";
export const STAKE_URL = `https://stake.com/?c=${code}`;

// In Stake's colours, but our own drawing: no copied logo, and no promises we can't check.
const BANNER = `<div style="background:radial-gradient(circle at 78% 0%,#1475e1 0%,rgba(20,117,225,0) 45%),linear-gradient(120deg,#0f212e 0%,#1a2c38 60%,#213743 100%);padding:22px 24px;display:flex;flex-wrap:wrap;gap:18px 28px;align-items:center;color:#fff">
  <span style="font-size:34px;line-height:1;font-weight:900;font-style:italic;letter-spacing:-1.5px">Stake</span>
  <span style="flex:1 1 240px;min-width:0">
    <span style="display:block;font-size:19px;line-height:1.25;font-weight:800">Bet on football at Stake</span>
    <span style="display:block;margin-top:4px;font-size:14px;color:#b1bad3">Sign up with code <strong style="color:#fff;background:#0f212e;border:1px solid #2f4553;border-radius:4px;padding:2px 7px">${code}</strong></span>
  </span>
  <span style="background:#00e701;color:#05080a;font-weight:700;font-size:15px;padding:13px 24px;border-radius:4px;white-space:nowrap">Open Stake</span>
  <span style="flex-basis:100%;font-size:12px;color:#b1bad3">18+. Only where betting is legal. Please gamble responsibly.</span>
</div>`;

/** Replaces the first Stake banner. One changed by hand in the admin stays as it is. */
export async function updateStakeBanner() {
  await db
    .update(adSlots)
    .set({ html: BANNER, url: STAKE_URL })
    .where(and(like(adSlots.html, "%Official Partner%"), like(adSlots.html, `%${code}%`), eq(adSlots.url, STAKE_URL)));
}
