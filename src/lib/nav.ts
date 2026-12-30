/** Main menu, shared by the desktop header and the phone menu. */
export const MAIN_NAV = [
  { href: "/matches", label: "Live scores", also: ["/results", "/match", "/competition", "/team"] },
  { href: "/analysis", label: "Analysis", also: [] },
  { href: "/news", label: "News", also: [] },
  { href: "/rankings", label: "Rankings", also: ["/profile"] },
];

export const YOUTUBE_URL = "https://www.youtube.com/channel/UClBYwQgboN_KZPJU3brtf_Q";

export function isNavActive(pathname: string, item: (typeof MAIN_NAV)[number]) {
  return [item.href, ...item.also].some((p) => pathname === p || pathname.startsWith(p + "/"));
}
