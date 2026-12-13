"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = { title: string; href: string; icon: LucideIcon };

// Each tab is its own route under /admin. Add new settings tabs here.
const tabs: Tab[] = [{ title: "Users", href: "/admin/users", icon: Users }];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav className="inline-flex h-9 w-fit items-center rounded-lg bg-muted p-1 text-muted-foreground">
      {tabs.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-full items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
              "hover:text-foreground [&_svg]:size-4",
              active && "bg-background text-foreground shadow-sm",
            )}
          >
            <tab.icon />
            {tab.title}
          </Link>
        );
      })}
    </nav>
  );
}
