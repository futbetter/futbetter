import Link from "next/link";
import { getSiteSettings } from "@/lib/settings";
import { socialLinks } from "@/lib/social";
import { Logo } from "./Logo";

// On a phone the two long lists stand side by side and the short one goes under them in a row.
const COLUMNS: { title: string; row?: boolean; links: { href: string; label: string }[] }[] = [
  {
    title: "Football",
    links: [
      { href: "/matches", label: "Live scores" },
      { href: "/results", label: "Results" },
      { href: "/rankings", label: "Tables" },
      { href: "/news", label: "News" },
      { href: "/transfers", label: "Transfers" },
      { href: "/analysis", label: "Analysis" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Use" },
      { href: "/cookies", label: "Cookie Policy" },
      { href: "/community-rules", label: "Community Rules" },
      { href: "/advertising-policy", label: "Advertising Policy" },
      { href: "/affiliate-disclosure", label: "Affiliate Disclosure" },
    ],
  },
  {
    title: "FutBetter",
    row: true,
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/advertise", label: "Advertise" },
    ],
  },
];

export async function Footer() {
  const settings = await getSiteSettings();

  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-10">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-muted">{settings.slogan}</p>
            <div className="mt-4 flex gap-2">
              {socialLinks(settings).map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface-2 text-foreground/80 transition hover:border-brand hover:text-brand"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title} className={col.row ? "col-span-2 border-t border-border pt-6 lg:col-span-1 lg:border-0 lg:pt-0" : ""}>
              <h2 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">{col.title}</h2>
              <ul className={col.row ? "flex flex-wrap gap-x-8 lg:block" : ""}>
                {col.links.map((l) => (
                  <li key={l.href}>
                    {/* These are on every page, so loading them all ahead would cost a visitor 15 requests each time. */}
                    <Link href={l.href} prefetch={false} className="flex min-h-10 items-center text-sm text-foreground/80 hover:text-brand">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-1 border-t border-border pt-5 text-xs text-muted lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="flex flex-wrap items-center gap-x-6">
            <a href={`mailto:${settings.contactEmail}`} className="flex min-h-9 items-center text-foreground/80 hover:text-brand">
              {settings.contactEmail}
            </a>
            <a href="https://sportscore.com/" target="_blank" rel="noopener" className="flex min-h-9 items-center underline hover:text-brand">
              Powered by SportScore
            </a>
          </div>
          <p className="flex items-center gap-2 py-1">
            <span className="rounded border border-border-strong px-1.5 py-0.5 font-bold text-foreground/80">18+</span>
            Where applicable. Please gamble responsibly.
          </p>
          <p className="py-1">&copy; {new Date().getFullYear()} FutBetter. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
