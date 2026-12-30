import type { Metadata } from "next";
import { after } from "next/server";
import "../globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { VisitTracker } from "@/components/VisitTracker";
import { Providers } from "@/components/Providers";
import { getSiteSettings } from "@/lib/settings";
import { shareTags } from "@/lib/share";
import { refreshFeed } from "@/lib/feed/sync";
import { SITE_URL } from "@/lib/site";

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
    ...shareTags({ title: `${settings.siteName} — ${settings.slogan}`, description: settings.heroText, path: "" }),
    robots: { index: true, follow: true },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  after(refreshFeed);

  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full antialiased">
      <head>
        {/* Google Search Console checks this again and again: removing it ends the owner's access.
            Written here and not in the metadata, which can be sent after the head. */}
        <meta name="google-site-verification" content="kx27JbyFCH0VbOMbRPYgz1B7nLSpMbp9p6Tdvx26A8k" />
      </head>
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
