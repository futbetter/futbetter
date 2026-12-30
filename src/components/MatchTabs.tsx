import Link from "next/link";

const TABS = [
  { href: "/matches", label: "Upcoming" },
  { href: "/results", label: "Results" },
];

export function MatchTabs({ current }: { current: "/matches" | "/results" }) {
  return (
    <nav className="mb-6 flex gap-2" aria-label="Matches">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.href === current ? "page" : undefined}
          className={`rounded-lg border px-4 py-2 text-sm font-bold ${
            t.href === current ? "border-brand bg-brand/10 text-brand" : "border-border text-muted hover:text-foreground"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
