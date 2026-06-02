"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { NavigationItem, Role } from "@/types";

const roleLabels: Record<Role, string> = {
  guest: "MEHMON",
  student: "TALABA",
  teacher: "O'QITUVCHI",
  methodist: "METODIST",
  expert: "EKSPERT",
  moderator: "MODERATOR",
  admin: "ADMIN",
  researcher: "TADQIQOTCHI",
};

export function AppSidebar({
  role,
  items,
  onNavigate,
}: {
  role: Role;
  items: NavigationItem[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full flex-col rounded-lg border border-border/80 bg-card/95 p-4 shadow-card backdrop-blur">
      <div className="space-y-3 border-b border-border pb-4">
        <Badge variant="primary">{roleLabels[role]}</Badge>
        <div>
          <p className="text-lg font-semibold tracking-tight">InkluSteam.uz</p>
          <p className="text-sm text-muted-foreground">
            Astronomiya ta'lim paneli
          </p>
        </div>
      </div>
      <nav className="mt-4 flex flex-1 flex-col gap-1">
        {items.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              className={cn(
                "flex items-center gap-3 rounded-md border px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                isActive
                  ? "border-primary/20 bg-primary !text-primary-foreground shadow-sm hover:bg-primary/95 hover:!text-primary-foreground"
                  : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              href={item.href}
              key={item.href}
              onClick={onNavigate}
            >
              <Icon className={cn("h-4 w-4 shrink-0", isActive ? "!text-primary-foreground" : undefined)} />
              <span className={cn(isActive ? "!text-primary-foreground" : undefined)}>{item.title}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
