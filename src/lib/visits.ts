import crypto from "crypto";

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|facebookexternalhit/i;

export function isBot(userAgent: string) {
  return !userAgent || BOT.test(userAgent);
}

export function deviceFrom(userAgent: string) {
  if (/ipad|tablet/i.test(userAgent)) return "tablet";
  if (/mobi|iphone|android/i.test(userAgent)) return "mobile";
  return "desktop";
}

/** Same person, same day → same key. A new day gives a new key. */
export function visitorKey(ip: string, userAgent: string, secret: string, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  return crypto.createHmac("sha256", secret).update(`${day}|${ip}|${userAgent}`).digest("hex").slice(0, 32);
}

/** Host name of the site that sent the visitor, or null for direct visits. */
export function sourceFrom(referrer: string, ownHost: string) {
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    return host && host !== ownHost.split(":")[0].replace(/^www\./, "") ? host.slice(0, 100) : null;
  } catch {
    return null;
  }
}
