import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <BookOpen className="size-4" />
      </div>
      <span className="truncate text-base font-semibold tracking-tight">My Stories</span>
    </div>
  );
}
