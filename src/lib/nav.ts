/** Main menu, shared by the desktop header and the phone menu. */
export const MAIN_NAV = [
  { href: "/", label: "Home", also: [] },
  { href: "/matches", label: "Live scores", also: ["/match", "/competition", "/team"] },
  { href: "/news", label: "News", also: [] },
  { href: "/transfers", label: "Transfers", also: [] },
  { href: "/analysis", label: "Analysis", also: [] },
  { href: "/results", label: "Results", also: [] },
  { href: "/rankings", label: "Rankings", also: ["/profile"] },
  { href: "/about", label: "About", also: [] },
];

/** The article categories shown on the transfers page. */
export const DEALS = "Transfers";
export const RUMOURS = "Rumours";

export const YOUTUBE_URL = "https://www.youtube.com/channel/UClBYwQgboN_KZPJU3brtf_Q";

export function isNavActive(pathname: string, item: (typeof MAIN_NAV)[number]) {
  if (item.href === "/") return pathname === "/";
  return [item.href, ...item.also].some((p) => pathname === p || pathname.startsWith(p + "/"));
}
