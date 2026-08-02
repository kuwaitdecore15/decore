"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fires a silent visit ping on every client-side route change. Failures are
 * ignored — analytics must never affect the visitor experience.
 */
export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
