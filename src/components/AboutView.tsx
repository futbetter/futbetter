import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { PickCards } from "@/components/Tips";
import { LEAGUES } from "@/lib/feed/config";
import { YOUTUBE_URL } from "@/lib/nav";
import { getArticles, getPicks } from "@/lib/queries";
import { getSiteSettings } from "@/lib/settings";
import { socialLinks } from "@/lib/social";

const orNone = <T,>(rows: Promise<T[]>) =>
  rows.catch((e): T[] => {
    console.error("[about] failed to load a section:", e);
    return [];
  });

/** The designed About page. The text of a page saved in the admin is shown by PageView instead. */
export async function AboutView() {
  const [settings, news, picks] = await Promise.all([
    getSiteSettings(),
    orNone(getArticles({ type: "NEWS", limit: 2 })),
    orNone(getPicks(1)),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <h1 className="text-balance text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">One place for the whole match</h1>
      <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">
        FutBetter is a football website and a YouTube channel. We follow ten leagues, from the Champions League to Georgia&apos;s Erovnuli Liga.
      </p>

      <div className="pitch mt-8">
        <section className="pitch-box">
          <h2>Before kick-off</h2>
          <p>Read the preview, see our prediction with its risk, and vote for who you think will win.</p>
          <Link href="/analysis">Match previews</Link>
        </section>
        <section className="pitch-circle">
          <h2>During the match</h2>
          <p>Follow the live score, the goals and the cards.</p>
          <Link href="/matches">Live scores</Link>
        </section>
        <section className="pitch-box pitch-box-end">
          <h2>After the whistle</h2>
          <p>Look up the result by day, then the report, the match statistics and the new league table.</p>
          <Link href="/results">Results</Link>
        </section>
      </div>

      <Row
        title="Between matches"
        text={
          <>
            <p>We write football news and collect transfers and rumours every day. Our stories link to the source they are based on.</p>
            <p className="mt-3 flex flex-wrap gap-x-5">
              <TextLink href="/news">All news</TextLink>
              <TextLink href="/transfers">Transfers</TextLink>
            </p>
          </>
        }
      >
        {news.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {news.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        )}
      </Row>

      <Row
        title="How we predict"
        text={
          <>
            <p>A simple model looks at recent league goals and home advantage, then gives each outcome a percentage.</p>
            <ul className="mt-4 space-y-2">
              <li><b className="text-brand">Low risk</b> is 65% or more.</li>
              <li><b className="text-gold">Medium risk</b> is 40% to 64%.</li>
              <li><b className="text-live">High risk</b> is under 40%.</li>
            </ul>
          </>
        }
      >
        {picks.length > 0 ? (
          <PickCards picks={picks} columns="sm:grid-cols-2" />
        ) : (
          <p className="text-muted">The model does not know about injuries, and low risk does not mean safe. New predictions appear here before the next round of matches.</p>
        )}
      </Row>

      <Row title="Leagues we follow" text={<p>Each one has its table and top scorers.</p>}>
        <ul className="grid gap-x-6 sm:grid-cols-2">
          {LEAGUES.map((l) => (
            <li key={l.local} className="border-b border-border">
              <Link href={`/rankings?league=${l.local}`} className="flex items-center gap-3 py-2.5 font-bold transition hover:text-brand">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/competitions/${l.slug}.webp`} alt="" width={26} height={26} loading="lazy" className="size-[26px] object-contain" />
                </span>
                <span className="min-w-0 flex-1">{l.name}</span>
                <span className="text-sm font-normal text-muted">{l.country}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Row>

      <Row title="Who pays for this">
        <div className="max-w-2xl space-y-3 text-muted">
          <p>
            Advertising does. The Stake banners and links on this site are adverts. If you sign up through one, we may earn a commission, and it costs you nothing extra.
          </p>
          <p>
            Betting is only for adults, and you can lose your money. Nothing on FutBetter is a promise that a bet will win.
          </p>
          <p>Scores, line-ups and statistics come from SportScore.</p>
          <p className="flex flex-wrap gap-x-5">
            <TextLink href="/affiliate-disclosure">Affiliate disclosure</TextLink>
            <TextLink href="/advertise">Advertise with us</TextLink>
          </p>
        </div>
      </Row>

      <Row title="Talk to us">
        <a href={`mailto:${settings.contactEmail}`} className="block text-xl font-black [overflow-wrap:anywhere] hover:text-brand sm:text-3xl">
          {settings.contactEmail}
        </a>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a href={YOUTUBE_URL} target="_blank" rel="noreferrer" className="btn-angled">
            Watch on YouTube
          </a>
          {socialLinks(settings)
            .filter((s) => s.href !== YOUTUBE_URL)
            .map(({ label, href, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="flex size-11 items-center justify-center rounded-full border border-border hover:border-brand hover:text-brand">
                <Icon size={18} />
              </a>
            ))}
        </div>
      </Row>
    </div>
  );
}

function Row({ title, text, children }: { title: string; text?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-14 grid gap-5 lg:mt-20 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
      <div>
        <h2 className="text-2xl font-black leading-tight">{title}</h2>
        {text && <div className="mt-3 max-w-xl text-muted">{text}</div>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="py-1.5 font-bold text-brand hover:underline">
      {children}
    </Link>
  );
}
