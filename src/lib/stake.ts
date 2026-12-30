import { and, eq, like, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { adSlots } from "@/lib/db/schema";
import { BANNER, code, STAKE_URL } from "@/lib/stake-banner";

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
