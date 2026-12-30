/** The address the site is served at. Without www it redirects, so links for search engines must not use that, and some apps do not follow it for preview pictures. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.futbetter.com")
  .replace("//futbetter.com", "//www.futbetter.com")
  .replace(/\/$/, "");
