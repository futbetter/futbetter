import "server-only";

export type Headline = { title: string; url: string; id: number };

const FEED = "https://www.espn.com/espn/rss/soccer/news";
const FRESH_MS = 5 * 60_000; // the feed itself is renewed every five minutes

let saved: { list: Headline[]; at: number } = { list: [], at: 0 };
let loading: Promise<void> | null = null;

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'" };

function field(item: string, name: string) {
  const raw = item.match(new RegExp(`<${name}>\\s*(?:<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|([^<]*))\\s*</${name}>`));
  return raw?.[1]?.trim() ?? raw?.[2]?.trim().replace(/&(amp|lt|gt|quot|apos|#39);/g, (e) => ENTITIES[e]) ?? "";
}

export function parseHeadlines(xml: string): Headline[] {
  return (xml.match(/<item>[\s\S]*?<\/item>/g) ?? [])
    .flatMap((item) => {
      const title = field(item, "title");
      const url = field(item, "link");
      const id = Number(url.match(/\/id\/(\d+)/)?.[1]);
      return title && title.length < 300 && url.startsWith("https://www.espn.com/") && id ? [{ title, url, id }] : [];
    })
    .sort((a, b) => b.id - a.id); // the dates in the feed change on every update, the story numbers only grow
}

/**
 * ESPN's public football headlines. Its terms ask for the headline unchanged,
 * a link to the full story, ESPN's name, and no adverts inside the list.
 */
export async function getHeadlines(limit: number) {
  if (Date.now() - saved.at > FRESH_MS) {
    loading ??= (async () => {
      try {
        const res = await fetch(FEED, { cache: "no-store", signal: AbortSignal.timeout(4000) });
        if (!res.ok) throw new Error(`${res.status}`);
        const list = parseHeadlines(await res.text());
        saved = { list: list.length ? list : saved.list, at: Date.now() };
      } catch (e) {
        console.error("[headlines]", e);
        saved.at = Date.now() - FRESH_MS + 60_000; // keep the old list and try again in a minute
      } finally {
        loading = null;
      }
    })();
    await loading;
  }
  return saved.list.slice(0, limit);
}
