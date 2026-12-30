import { SITE_URL } from "@/lib/site";
import type { Metadata } from "next";

/** Headline, text and picture shown when someone shares the page. */
export function shareTags(page: { title: string; description?: string; path: string; image?: string | null; article?: boolean }): Pick<Metadata, "openGraph" | "twitter"> {
  const { title, description } = page;
  const image = new URL(page.image || "/share.jpg", SITE_URL).href;
  return {
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${page.path}`,
      siteName: "FutBetter",
      type: page.article ? "article" : "website",
      images: [{ url: image, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
