import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { pageVisits } from "@/lib/db/schema";
import { isStaffRole } from "@/lib/roles";
import { deviceFrom, isBot, sourceFrom, visitorKey } from "@/lib/visits";

const bodySchema = z.object({
  path: z.string().startsWith("/").max(300),
  referrer: z.string().max(2000).optional().default(""),
});

const done = () => new Response(null, { status: 204 });

export async function POST(req: Request) {
  const secret = process.env.AUTH_SECRET;
  const userAgent = req.headers.get("user-agent") ?? "";
  const host = req.headers.get("host") ?? "";

  if (!secret || isBot(userAgent)) return done();
  if (req.headers.get("sec-fetch-site") === "cross-site") return done();

  const body = bodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return new Response(null, { status: 400 });

  try {
    const session = await auth();
    if (isStaffRole(session?.user?.role)) return done(); // don't count ourselves

    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
    await db.insert(pageVisits).values({
      visitorKey: visitorKey(ip, userAgent, secret),
      userId: session?.user?.id ?? null,
      path: body.data.path,
      source: sourceFrom(body.data.referrer, host),
      country: req.headers.get("x-vercel-ip-country")?.slice(0, 2) ?? null,
      device: deviceFrom(userAgent),
    });
  } catch (e) {
    // Counting visits must never break the site.
    console.error("[visit] not saved:", e);
  }
  return done();
}
