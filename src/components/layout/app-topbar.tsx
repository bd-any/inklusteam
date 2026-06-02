"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Bell, LogOut, Menu } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { adminService, sharedService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";

export function AppTopbar({
  title,
  onMenuClick,
}: {
  title: string;
  onMenuClick: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuth();
  const notificationsPath = user ? `/${user.role}/notifications` : "/login";

  const notificationsQuery = useQuery({
    queryKey: ["topbar-notifications", user?.id, user?.role],
    queryFn: () =>
      user?.role === "admin"
        ? adminService.getNotificationFeed()
        : sharedService.getNotificationFeed(),
    enabled: Boolean(user?.id),
    staleTime: 60_000,
  });

  return (
    <header className="app-sticky-top sticky z-20 flex flex-wrap items-center gap-3 rounded-lg border border-border/70 bg-card/90 px-3 py-3 shadow-card backdrop-blur md:px-4">
      <Button
        aria-label="Navigatsiyani ochish"
        className="lg:hidden"
        onClick={onMenuClick}
        size="icon"
        variant="outline"
      >
        <Menu className="h-4 w-4" />
      </Button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-muted-foreground">{pathname}</p>
        <h2 className="truncate text-lg font-semibold">{title}</h2>
      </div>
      <div className="ml-auto flex items-center gap-2">
        {user ? (
          <Button asChild className="relative" size="icon" variant="outline">
            <Link aria-label="Bildirishnomalar" href={notificationsPath}>
              <Bell className="h-4 w-4" />
              {notificationsQuery.data?.unreadCount ? (
                <span className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">
                  {notificationsQuery.data.unreadCount > 9 ? "9+" : notificationsQuery.data.unreadCount}
                </span>
              ) : null}
            </Link>
          </Button>
        ) : null}
        <ThemeToggle />
        {user ? (
          <div className="hidden max-w-xs items-center gap-3 rounded-md border border-border/70 bg-background/70 px-3 py-2 sm:flex">
            <Avatar name={user.fullName} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
        ) : null}
      </div>
      <Button
        aria-label="Chiqish"
        onClick={async () => {
          await logout();
          router.push("/login");
        }}
        size="icon"
        variant="outline"
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </header>
  );
}
