import list from "@/content/photos.json";
import playerCovers from "@/content/players.json";

export type Credit = { what: string; artist: string; license: string; licenseUrl: string; page: string };
export type Photo = Credit & { src: string };

const photos = list as Record<string, Photo>;

/** The home ground of a club, if we have a photo we are allowed to use. */
export const groundPhoto = (teamSlug: string): Photo | undefined => (teamSlug === "generic" ? undefined : photos[teamSlug]);

/** A cover for a match article: the home ground, or else the other team's. The credit under it says which. */
export const matchCover = (homeSlug: string, awaySlug: string) => (groundPhoto(homeSlug) ?? groundPhoto(awaySlug) ?? photos.generic)?.src ?? null;

/** Player covers are made from one or more photos: cut out, on the colours of the club. */
type Cover = { credits: Credit[]; edited: boolean };
const covers = new Map<string, Cover>();
for (const p of Object.values(photos)) covers.set(p.src, { credits: [p], edited: false });
for (const [src, credits] of Object.entries(playerCovers)) covers.set(src, { credits, edited: true });
export const coverCredits = (src: string | null | undefined) => (src ? covers.get(src) : undefined);
