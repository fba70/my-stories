"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdmin, ROLES } from "@/lib/roles";
import { auth } from "@/server/auth";
import { getSession } from "@/server/auth/session";
import { deleteAvatar } from "@/server/profile";

export type AdminActionResult = { ok: true } | { ok: false; error: string };

const userIdSchema = z.string().min(1).max(64);

/** Admin check + "not yourself" guard, so an admin cannot lock themself out. */
type Guard = { ok: true; userId: string } | { ok: false; error: string };

async function guard(targetUserId: unknown): Promise<Guard> {
  const session = await getSession();
  if (!session || !isAdmin(session.user.role)) {
    return { ok: false, error: "Only admins can do this." };
  }
  const id = userIdSchema.safeParse(targetUserId);
  if (!id.success) return { ok: false, error: "Invalid user." };
  if (id.data === session.user.id) {
    return { ok: false, error: "You cannot change your own account here." };
  }
  return { ok: true, userId: id.data };
}

async function run(fn: () => Promise<unknown>): Promise<AdminActionResult> {
  try {
    await fn();
    revalidatePath("/admin/users");
    return { ok: true };
  } catch (err) {
    console.error("admin action failed", err);
    return { ok: false, error: err instanceof Error ? err.message : "Action failed." };
  }
}

export async function setUserRole(userId: string, role: string): Promise<AdminActionResult> {
  const g = await guard(userId);
  if (!g.ok) return g;
  const r = z.enum(ROLES).safeParse(role);
  if (!r.success) return { ok: false, error: "Invalid role." };
  return run(async () =>
    auth.api.setRole({ headers: await headers(), body: { userId: g.userId, role: r.data } }),
  );
}

export async function banUser(userId: string): Promise<AdminActionResult> {
  const g = await guard(userId);
  if (!g.ok) return g;
  // Ban also ends all the user's sessions.
  return run(async () => auth.api.banUser({ headers: await headers(), body: { userId: g.userId } }));
}

export async function unbanUser(userId: string): Promise<AdminActionResult> {
  const g = await guard(userId);
  if (!g.ok) return g;
  return run(async () => auth.api.unbanUser({ headers: await headers(), body: { userId: g.userId } }));
}

export async function deleteUser(userId: string): Promise<AdminActionResult> {
  const g = await guard(userId);
  if (!g.ok) return g;
  return run(async () => {
    await auth.api.removeUser({ headers: await headers(), body: { userId: g.userId } });
    // Clean up the user's files. A missing file is fine.
    await deleteAvatar(g.userId).catch((err) => console.warn("avatar cleanup failed", err));
  });
}
