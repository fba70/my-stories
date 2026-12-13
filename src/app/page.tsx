import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { getLastPath } from "@/server/ui-state";

export default function Root() {
  return (
    <Suspense fallback={null}>
      <RootRedirect />
    </Suspense>
  );
}

// Signed in → last page the user was on (or /home). Signed out → /sign-in.
async function RootRedirect() {
  if (!(await getSession())) redirect("/sign-in");
  redirect((await getLastPath()) ?? "/home");
  return null;
}
