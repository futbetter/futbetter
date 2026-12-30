import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Mail } from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import { socialLinks } from "@/lib/social";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the FutBetter team.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-3 text-3xl font-black">Contact</h1>
      <p className="mb-8 text-sm text-muted">
        Questions, feedback, partnership or advertising enquiries — we&apos;d love to hear from you.
      </p>

      <div className="space-y-3">
        <ContactRow icon={<Mail size={18} />} label={settings.contactEmail} href={`mailto:${settings.contactEmail}`} />
        {socialLinks(settings).map(({ label, href, Icon }) => (
          <ContactRow key={label} icon={<Icon size={18} />} label={label} href={href} />
        ))}
      </div>

      <p className="mt-8 text-sm text-muted">
        Looking to advertise or sponsor a match? Visit our{" "}
        <Link href="/advertise" className="text-brand hover:underline">Advertise</Link> page for formats and packages.
      </p>
    </div>
  );
}

function ContactRow({ icon, label, href }: { icon: React.ReactNode; label: string; href: string }) {
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel="noreferrer"
      className="card card-hover flex items-center gap-3 p-4"
    >
      <span className="text-brand">{icon}</span>
      <span className="min-w-0 flex-1 break-words font-medium">{label}</span>
      <ChevronRight size={16} className="shrink-0 text-muted" />
    </a>
  );
}
