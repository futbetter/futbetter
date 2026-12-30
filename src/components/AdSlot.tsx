import { getActiveAd } from "@/lib/ads";
import { BANNER } from "@/lib/stake-banner";
import { StakeAd } from "./StakeBanner";

export async function AdSlot({ code, className }: { code: string; className?: string }) {
  const ad = await getActiveAd(code);
  if (!ad) return null;

  const clickHref = `/api/ads/${ad.id}/click`;

  // Our own banner is a strip with the matches of the day. One changed by hand is shown as it is.
  if (ad.html === BANNER)
    return (
      <a
        href={clickHref}
        target="_blank"
        rel="noreferrer sponsored"
        className={`block overflow-hidden rounded-xl border border-border ${className ?? ""}`}
      >
        <StakeAd />
      </a>
    );

  return (
    <div className={`overflow-hidden rounded-xl border border-border bg-surface-2 ${className ?? ""}`}>
      <a href={clickHref} target="_blank" rel="noreferrer sponsored" className="block">
        {ad.html ? (
          <div dangerouslySetInnerHTML={{ __html: ad.html }} />
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ad.desktopImageUrl ?? undefined}
              alt={ad.name}
              className="hidden w-full object-cover sm:block"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ad.mobileImageUrl ?? ad.desktopImageUrl ?? undefined}
              alt={ad.name}
              className="block w-full object-cover sm:hidden"
            />
          </>
        )}
      </a>
      <p className="px-2 py-1 text-center text-[9px] uppercase tracking-wider text-muted">
        Advertisement
      </p>
    </div>
  );
}
