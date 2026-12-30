"use client";

import { Link2, Check } from "lucide-react";
import { FacebookIcon, TelegramIcon, WhatsAppIcon, XIcon } from "@/components/icons/SocialIcons";
import { useState } from "react";

// Icons only on a phone, so all five fit in one row.
const BUTTON =
  "flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-semibold text-muted transition hover:border-brand hover:text-brand sm:min-h-9";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    {
      label: "Telegram",
      icon: TelegramIcon,
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
    },
    {
      label: "X",
      icon: XIcon,
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    },
    {
      label: "Facebook",
      icon: FacebookIcon,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      label: "WhatsApp",
      icon: WhatsAppIcon,
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
    },
  ];

  return (
    <div className="grid grid-cols-5 gap-2 sm:flex sm:flex-wrap">
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noreferrer"
          className={BUTTON}
        >
          <l.icon size={15} /> <span className="sr-only sm:not-sr-only">{l.label}</span>
        </a>
      ))}
      <button
        onClick={() => {
          navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className={BUTTON}
      >
        {copied ? <Check size={15} className="text-brand" /> : <Link2 size={15} />}{" "}
        <span className="sr-only sm:not-sr-only" aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
      </button>
    </div>
  );
}
