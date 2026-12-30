"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Reports each page view to /api/visit. Failures are ignored on purpose. */
export function VisitTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    const firstPage = lastPath.current === null;
    lastPath.current = pathname;

    fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname, referrer: firstPage ? document.referrer : "" }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
