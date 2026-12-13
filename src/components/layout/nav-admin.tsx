"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

/** Sidebar entry for platform admins only. */
export function NavAdmin() {
  const pathname = usePathname();
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild tooltip="System settings" isActive={pathname.startsWith("/admin")}>
        <Link href="/admin">
          <Settings />
          <span>System settings</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
