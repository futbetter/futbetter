import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="FutBetter home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-mark.png" alt="" width={47} height={34} />
      <span className="text-lg font-black italic tracking-tight">
        Fut<span className="text-brand">Better</span>
      </span>
    </Link>
  );
}
