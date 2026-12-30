import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-black">This page doesn&apos;t exist</h1>
      <p className="mt-3 text-muted">The link may be old or mistyped. Try one of these instead.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/matches" className="rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-black">See matches</Link>
        <Link href="/" className="rounded-lg border border-border px-5 py-2.5 text-sm font-bold">Go to the home page</Link>
      </div>
    </div>
  );
}
