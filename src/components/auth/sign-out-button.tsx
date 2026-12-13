"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

export function SignOutButton() {
  const router = useRouter();
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip="Log out"
        onClick={async () => {
          await signOut();
          router.replace("/sign-in");
          router.refresh();
        }}
      >
        <LogOut />
        <span>Log out</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
