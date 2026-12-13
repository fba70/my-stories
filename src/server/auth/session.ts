import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/roles";
import { auth } from "@/server/auth";

/** Current session, or null. Use in server components, server actions, route handlers. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** Current session, or redirect to /sign-in. */
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session;
}

/** Current admin session. Signed out → /sign-in. Not an admin → /home. */
export async function requireAdmin() {
  const session = await requireSession();
  if (!isAdmin(session.user.role)) redirect("/home");
  return session;
}
