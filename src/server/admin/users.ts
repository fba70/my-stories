import "server-only";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/server/auth";

export const USERS_PAGE_SIZE = 20;

export const usersQuerySchema = z.object({
  q: z.string().trim().max(200).optional().catch(undefined),
  field: z.enum(["email", "name"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).optional().catch(undefined),
});
export type UsersQuery = z.infer<typeof usersQuerySchema>;

/** One page of users for the admin table. Better Auth checks that the caller is an admin. */
export async function listUsersPage(query: UsersQuery) {
  const page = query.page ?? 1;
  const res = await auth.api.listUsers({
    headers: await headers(),
    query: {
      limit: USERS_PAGE_SIZE,
      offset: (page - 1) * USERS_PAGE_SIZE,
      sortBy: "createdAt",
      sortDirection: "desc",
      ...(query.q
        ? { searchValue: query.q, searchField: query.field ?? "email", searchOperator: "contains" as const }
        : {}),
    },
  });

  return {
    users: res.users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image ?? null,
      role: u.role ?? "user",
      banned: Boolean(u.banned),
      createdAt: new Date(u.createdAt).toISOString(),
    })),
    total: res.total,
    page,
    pageCount: Math.max(1, Math.ceil(res.total / USERS_PAGE_SIZE)),
  };
}

export type AdminUserRow = Awaited<ReturnType<typeof listUsersPage>>["users"][number];
