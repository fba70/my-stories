import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { getLastPath } from "@/server/ui-state";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-6">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      {children}
    </main>
  );
}

async function RedirectIfSignedIn() {
  if (await getSession()) redirect((await getLastPath()) ?? "/home");
  return null;
}
