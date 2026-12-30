import type { Credit } from "@/lib/photos";

const link = "underline hover:text-brand";

/** The licences ask for the author, the licence, a link to the original and a word on what we changed. */
export function PhotoCredit({ credits, edited = false, className = "" }: { credits: Credit[]; edited?: boolean; className?: string }) {
  return (
    <p className={`text-xs text-muted ${className}`}>
      {credits.map((c) => (
        <span key={c.page}>
          {c.what}. Photo:{" "}
          <a href={c.page} target="_blank" rel="noreferrer" className={link}>
            {c.artist}
          </a>
          ,{" "}
          {c.licenseUrl ? (
            <a href={c.licenseUrl} target="_blank" rel="noreferrer" className={link}>
              {c.license}
            </a>
          ) : (
            c.license
          )}
          .{" "}
        </span>
      ))}
      {edited ? "Cropped and edited by FutBetter." : "Cropped."}
    </p>
  );
}
