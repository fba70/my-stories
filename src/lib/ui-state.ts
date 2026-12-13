/** UI state kept in cookies (per browser). Shared by client writers and server readers. */

export const SIDEBAR_COOKIE = "sidebar_state"; // written by src/components/ui/sidebar.tsx
export const LAST_PATH_COOKIE = "last_path";
export const UI_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

// Only signed-in app pages are remembered.
const REMEMBERED_PREFIXES = ["/home", "/chat", "/admin"];

/** Returns a safe in-app path, or null. Blocks open redirects ("//evil.com", "https://...") and unknown pages. */
export function safeAppPath(value: string | null | undefined): string | null {
  if (!value || value.length > 512) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  const ok = REMEMBERED_PREFIXES.some(
    (p) => value === p || value.startsWith(`${p}/`) || value.startsWith(`${p}?`),
  );
  return ok ? value : null;
}
