import { timingSafeEqual } from "crypto";
import { syncAll } from "@/lib/feed/sync";

export const maxDuration = 300;

/** Daily full update, called by Vercel Cron. Visitors keep the scores fresh in between. */
export async function GET(req: Request) {
  const expected = Buffer.from(`Bearer ${process.env.CRON_SECRET ?? ""}`);
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  if (!process.env.CRON_SECRET || given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return new Response("Not allowed", { status: 401 });
  }
  return Response.json(await syncAll());
}
