import type { Metadata } from "next";
import { after } from "next/server";
import "../globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { VisitTracker } from "@/components/VisitTracker";
import { Providers } from "@/components/Providers";
import { getSiteSettings } from "@/lib/settings";
import { refreshFeed } from "@/lib/feed/sync";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://futbetter.com";

// FutBetter is entirely database-driven (live votes, sessions, admin-edited
// content), so we render everything dynamically rather than attempting
// static generation.
export const dynamic = "force-dynamic";
// Room for the score update that runs after the page is sent.
export const maxDuration = 300;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${settings.siteName} — ${settings.slogan}`,
      template: `%s | ${settings.siteName}`,
    },
    description:
      "FutBetter is a football media platform with news, tactical analysis, FutBetter predictions, and community voting on every major match.",
    openGraph: {
      type: "website",
      siteName: settings.siteName,
      title: `${settings.siteName} — ${settings.slogan}`,
      description: settings.heroText,
    },
    twitter: {
      card: "summary_large_image",
      title: `${settings.siteName} — ${settings.slogan}`,
    },
    robots: { index: true, follow: true },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  after(refreshFeed);

  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Providers>
          <VisitTracker />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
