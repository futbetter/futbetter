import type { Photo } from "@/lib/photos";

/** The licences ask for the author, the licence and a link to the original. */
export function PhotoCredit({ photo, className = "" }: { photo: Photo; className?: string }) {
  return (
    <p className={`text-xs text-muted ${className}`}>
      {photo.what}. Photo:{" "}
      <a href={photo.page} target="_blank" rel="noreferrer" className="underline hover:text-brand">
        {photo.artist}
      </a>
      ,{" "}
      {photo.licenseUrl ? (
        <a href={photo.licenseUrl} target="_blank" rel="noreferrer" className="underline hover:text-brand">
          {photo.license}
        </a>
      ) : (
        photo.license
      )}
      , cropped
    </p>
  );
}
