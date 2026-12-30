import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:py-24 text-center">
      <h1 className="text-3xl font-black">This page doesn&apos;t exist</h1>
      <p className="mt-3 text-muted">The link may be old or mistyped. Try one of these instead.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/matches" className="btn-angled">See matches</Link>
        <Link href="/" className="btn-angled-outline">Go to the home page</Link>
      </div>
    </div>
  );
}
