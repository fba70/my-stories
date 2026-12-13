"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { LAST_PATH_COOKIE, UI_COOKIE_MAX_AGE, safeAppPath } from "@/lib/ui-state";

function Tracker() {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  useEffect(() => {
    const path = safeAppPath(search ? `${pathname}?${search}` : pathname);
    if (!path) return;
    document.cookie = `${LAST_PATH_COOKIE}=${encodeURIComponent(path)}; path=/; max-age=${UI_COOKIE_MAX_AGE}; samesite=lax`;
  }, [pathname, search]);

  return null;
}

/** Saves the current page + tab (with query) in a cookie, so the app can bring the user back to it. */
export function RouteMemory() {
  return (
    <Suspense fallback={null}>
      <Tracker />
    </Suspense>
  );
}
