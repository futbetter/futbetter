import { BANNER, STAKE_URL } from "@/lib/stake-banner";

/** The same Stake banner as in the ad slots, for places that always show it. */
export function StakeBanner() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-2">
      <a href={STAKE_URL} target="_blank" rel="noopener sponsored" className="block">
        <div dangerouslySetInnerHTML={{ __html: BANNER }} />
      </a>
      <p className="px-2 py-1 text-center text-[9px] uppercase tracking-wider text-muted">Advertisement</p>
    </div>
  );
}
