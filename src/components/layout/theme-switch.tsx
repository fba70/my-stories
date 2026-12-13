"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

/**
 * Menu item that shows the current mode (Light / Dark). Click to switch.
 * Icon and label use the `dark:` class on <html>, so server and client render the same (no flash).
 */
export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip="Switch light / dark"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <Sun className="dark:hidden" />
        <Moon className="hidden dark:block" />
        <span className="dark:hidden">Light mode</span>
        <span className="hidden dark:inline">Dark mode</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
