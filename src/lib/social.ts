import { InstagramIcon, TelegramIcon, TikTokIcon, XIcon, YouTubeIcon } from "@/components/icons/SocialIcons";
import { YOUTUBE_URL } from "@/lib/nav";
import type { SiteSettings } from "@/lib/settings";

/** Our own channels, shared by the footer and the contact page. One left empty in the admin is not shown. */
export function socialLinks(settings: SiteSettings) {
  return [
    { label: "YouTube", href: YOUTUBE_URL, Icon: YouTubeIcon },
    { label: "Telegram", href: settings.socialTelegram, Icon: TelegramIcon },
    { label: "Instagram", href: settings.socialInstagram, Icon: InstagramIcon },
    { label: "X", href: settings.socialX, Icon: XIcon },
    { label: "TikTok", href: settings.socialTiktok, Icon: TikTokIcon },
  ].filter((s) => s.href);
}
