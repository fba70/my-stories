import { Suspense } from "react";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/server/auth/session";

export const metadata = { title: "System settings · My Stories" };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">System settings</h1>
        <p className="text-muted-foreground">Platform admins only.</p>
      </div>
      <AdminTabs />
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </div>
  );
}

// Server check for every admin page. Not an admin → /home.
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}
