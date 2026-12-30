"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Loads the page's new content from time to time while someone is looking at it. */
export function PageRefresher({ everyMs }: { everyMs: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, everyMs);
    return () => clearInterval(id);
  }, [router, everyMs]);
  return null;
}
