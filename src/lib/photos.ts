import list from "@/content/photos.json";

export type Photo = { src: string; what: string; artist: string; license: string; licenseUrl: string; page: string };

const photos = list as Record<string, Photo>;

/** The home ground of a club, if we have a photo we are allowed to use. */
export const groundPhoto = (teamSlug: string): Photo | undefined => (teamSlug === "generic" ? undefined : photos[teamSlug]);

/** A cover for a match article: the home ground, or else the other team's. The credit under it says which. */
export const matchCover = (homeSlug: string, awaySlug: string) => (groundPhoto(homeSlug) ?? groundPhoto(awaySlug) ?? photos.generic)?.src ?? null;

const bySrc = new Map(Object.values(photos).map((p) => [p.src, p]));
export const photoBySrc = (src: string | null | undefined) => (src ? bySrc.get(src) : undefined);
