/** Platform roles (Better Auth admin plugin, stored in user.role). */
export const ROLES = ["user", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  user: "User",
  admin: "Admin",
};

/** Better Auth may store several roles as "a,b". */
export function isAdmin(role: string | null | undefined) {
  return (role ?? "").split(",").map((r) => r.trim()).includes("admin");
}
