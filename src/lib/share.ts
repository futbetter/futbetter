import type { Metadata } from "next";

// The site lives on www. Some apps don't follow the redirect when they load a preview picture.
const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://futbetter.com").replace("//futbetter.com", "//www.futbetter.com").replace(/\/$/, "");

/** Headline, text and picture shown when someone shares the page. */
export function shareTags(page: { title: string; description?: string; path: string; image?: string | null; article?: boolean }): Pick<Metadata, "openGraph" | "twitter"> {
  const { title, description } = page;
  const image = new URL(page.image || "/share.jpg", base).href;
  return {
    openGraph: {
      title,
      description,
      url: `${base}${page.path}`,
      siteName: "FutBetter",
      type: page.article ? "article" : "website",
      images: [{ url: image, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
