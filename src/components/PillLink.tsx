import Link from "next/link";

/** One choice in a row of filters, such as a league or a news category. */
export function PillLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`tag min-h-9 transition ${active ? "tag-brand" : "hover:border-brand/50 hover:text-brand"}`}
    >
      {children}
    </Link>
  );
}
