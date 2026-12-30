import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** The heading of a section, the same on every page, with an optional link on the right. */
export function SectionTitle({ children, href, linkLabel = "View all" }: { children: React.ReactNode; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 className="flex min-w-0 items-center gap-2.5 text-xl font-black leading-tight">
        <span className="section-bar shrink-0" /> {children}
      </h2>
      {href && (
        <Link href={href} className="-my-2 flex shrink-0 items-center gap-1 py-2 text-sm font-semibold text-brand hover:underline">
          {linkLabel} <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}
