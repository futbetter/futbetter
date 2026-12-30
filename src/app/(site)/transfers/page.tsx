import type { Metadata } from "next";
import { SectionTitle } from "@/components/SectionTitle";
import { getArticles } from "@/lib/queries";
import { DEALS, RUMOURS } from "@/lib/nav";
import { ArticleCard } from "@/components/ArticleCard";
import { AdSlot } from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "Football Transfers and Rumours",
  description: "Football transfer deals and the latest rumours, with a link to the source of every story.",
};

export default async function TransfersPage() {
  const [rumours, deals] = await Promise.all([
    getArticles({ category: RUMOURS, limit: 12 }),
    getArticles({ category: DEALS, limit: 12 }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-2 text-3xl font-black">Transfers and rumours</h1>
      <p className="mb-6 max-w-2xl text-sm text-muted">
        Who is moving and who might be. Every story links to its source.
      </p>
      <Group title="Rumours" note="Reported by the media, not confirmed by the clubs." articles={rumours} />
      <AdSlot code="AD_ARTICLE_TOP" className="mb-12" />
      <Group title="Deals" note="Signed, agreed or close to it." articles={deals} />
    </div>
  );
}

function Group({ title, note, articles }: { title: string; note: string; articles: Awaited<ReturnType<typeof getArticles>> }) {
  return (
    <section className="mb-12">
      <SectionTitle>{title}</SectionTitle>
      <p className="-mt-2 mb-4 text-sm text-muted">{note}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <ArticleCard key={a.id} article={{ ...a, publishAt: a.publishAt?.toString() }} />
        ))}
      </div>
      {articles.length === 0 && <p className="text-sm text-muted">Nothing here yet.</p>}
    </section>
  );
}
