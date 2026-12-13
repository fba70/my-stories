import { Suspense } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { NavAdmin } from "@/components/layout/nav-admin";
import { RouteMemory } from "@/components/layout/route-memory";
import { ProfileDialog } from "@/components/profile/profile-dialog";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { isAdmin } from "@/lib/roles";
import { requireSession } from "@/server/auth/session";
import { getSidebarOpen } from "@/server/ui-state";

export default function AppLayout({ children }: LayoutProps<"/">) {
  // The shell reads the sidebar cookie (request data), so it sits in <Suspense>.
  return (
    <Suspense fallback={null}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}

async function AppShell({ children }: { children: React.ReactNode }) {
  const sidebarOpen = await getSidebarOpen();
  return (
    <SidebarProvider defaultOpen={sidebarOpen}>
      <RouteMemory />
      <AppSidebar
        user={
          <Suspense fallback={<Skeleton className="h-12 w-full rounded-md" />}>
            <SessionUser />
          </Suspense>
        }
      />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

// Server session check for every page in this group. Redirects to /sign-in when signed out.
// Admins also get the "System settings" entry right under their user row.
async function SessionUser() {
  const { user } = await requireSession();
  return (
    <>
      <ProfileDialog name={user.name} email={user.email} image={user.image} />
      {isAdmin(user.role) && <NavAdmin />}
    </>
  );
}
