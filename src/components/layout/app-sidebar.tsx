"use client";

import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Logo } from "@/components/layout/logo";
import { NavMain } from "@/components/layout/nav-main";
import { ThemeSwitch } from "@/components/layout/theme-switch";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

// Clicks on these do their own thing; any other click in the sidebar toggles it.
const INTERACTIVE = "a,button,input,label,select,textarea,[role=menuitem],[role=button],[data-sidebar=menu-button]";

/** 3 parts: logo/name, menu, bottom (user, theme, log out). `user` is a server-rendered slot. */
export function AppSidebar({ user }: { user: React.ReactNode }) {
  const { toggleSidebar, isMobile } = useSidebar();

  function onEmptyClick(e: React.MouseEvent<HTMLDivElement>) {
    if (isMobile) return; // on phones the sidebar is a panel; tap outside closes it
    if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
    toggleSidebar();
  }

  return (
    <Sidebar collapsible="icon" onClick={onEmptyClick} className="group-data-[state=collapsed]:cursor-e-resize group-data-[state=expanded]:cursor-w-resize [&_:is(a,button,[data-sidebar=menu-button])]:cursor-pointer">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="My Stories">
              <Link href="/home">
                <Logo />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain />
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu className="gap-1">
          {user}
          <ThemeSwitch />
          <SignOutButton />
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
