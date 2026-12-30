import type { Metadata } from "next";
import { AboutView } from "@/components/AboutView";
import { PageView } from "@/components/PageView";
import { DEFAULT_PAGES } from "@/lib/default-pages";
import { getPageBySlug } from "@/lib/queries";
import { shareTags } from "@/lib/share";

const standard = DEFAULT_PAGES.find((p) => p.slug === "about")!;

/** The page saved in the admin, if someone wrote their own text there. An untouched copy of our text, old or new, does not count. */
async function getOwnPage() {
  const page = await getPageBySlug("about");
  if (!page) return null;
  const same = page.contentMarkdown.trim() === standard.contentMarkdown.trim() || page.contentMarkdown.includes("what thousands of other fans think");
  return same ? null : page;
}

export async function generateMetadata(): Promise<Metadata> {
  const { title, seoDescription } = (await getOwnPage()) ?? standard;
  const description = seoDescription ?? undefined;
  return { title, description, ...shareTags({ title, description, path: "/about" }) };
}

export default async function AboutPage() {
  const own = await getOwnPage();
  return own ? <PageView title={own.title} contentMarkdown={own.contentMarkdown} /> : <AboutView />;
}
