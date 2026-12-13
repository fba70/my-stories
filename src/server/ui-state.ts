import "server-only";
import { cookies } from "next/headers";
import { LAST_PATH_COOKIE, SIDEBAR_COOKIE, safeAppPath } from "@/lib/ui-state";

/** Sidebar open state from the cookie. Default: open. */
export async function getSidebarOpen() {
  return (await cookies()).get(SIDEBAR_COOKIE)?.value !== "false";
}

/** Last app page the user was on (path + query), or null. */
export async function getLastPath() {
  const raw = (await cookies()).get(LAST_PATH_COOKIE)?.value;
  if (!raw) return null;
  try {
    return safeAppPath(decodeURIComponent(raw));
  } catch {
    return null;
  }
}
