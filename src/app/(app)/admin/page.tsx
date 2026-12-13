import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLastPath } from "@/server/ui-state";

export default function AdminIndex() {
  return (
    <Suspense fallback={null}>
      <AdminRedirect />
    </Suspense>
  );
}

// /admin → the admin tab the user was on last time (or Users).
async function AdminRedirect() {
  const last = await getLastPath();
  redirect(last?.startsWith("/admin/") ? last : "/admin/users");
  return null;
}
