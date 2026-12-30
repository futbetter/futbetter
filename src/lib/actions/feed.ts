"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth-guards";
import { logAudit } from "@/lib/audit";
import { createTables, deleteSamples, publishPreparedNews } from "@/lib/feed/setup";
import { syncAll } from "@/lib/feed/sync";

/** First run: adds the missing tables, loads real matches, publishes the prepared news. Safe to press again. */
export async function setUpFeed() {
  const user = await requireStaff(["SUPER_ADMIN"]);
  await createTables();
  const r = await syncAll(() => publishPreparedNews(user.id!));
  await logAudit({ adminId: user.id, adminName: user.name, action: "SET_UP", entityType: "score_feed", details: r });
  revalidatePath("/", "layout");
  redirect("/admin/feed");
}

export async function updateFeedNow() {
  const user = await requireStaff();
  const r = await syncAll();
  await logAudit({ adminId: user.id, adminName: user.name, action: "UPDATE", entityType: "score_feed", details: r });
  revalidatePath("/", "layout");
  redirect("/admin/feed");
}

export async function deleteSampleContent(formData: FormData) {
  const user = await requireStaff(["SUPER_ADMIN"]);
  if (formData.get("confirm") !== "on") return;
  const r = await deleteSamples(formData.getAll("match").map(String), formData.getAll("article").map(String));
  await logAudit({ adminId: user.id, adminName: user.name, action: "DELETE", entityType: "sample_content", details: r });
  revalidatePath("/", "layout");
  redirect("/admin/feed");
}
