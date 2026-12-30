import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { isStaffRole } from "@/lib/roles";
import { isBot } from "@/lib/visits";

/** True only for real people: not bots, not page preloads, not our own staff. */
export async function shouldCount() {
  const h = await headers();
  if (isBot(h.get("user-agent") ?? "")) return false;
  if (h.get("next-router-prefetch") || h.get("sec-purpose")?.includes("prefetch")) return false;
  const session = await auth();
  return !isStaffRole(session?.user?.role);
}
