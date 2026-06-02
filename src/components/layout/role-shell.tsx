"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { dashboardHomeByRole } from "@/config/navigation";
import { useAuth } from "@/lib/providers/auth-provider";
import type { NavigationItem, Role } from "@/types";

export function RoleShell({
  role,
  title,
  items,
  children,
}: {
  role: Role;
  title: string;
  items: NavigationItem[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isLoading, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const hasRoleAccess =
    Boolean(user) && (user?.role === role || (role === "expert" && user?.role === "methodist"));

  useEffect(() => {
    if (!isLoading && (!user || !hasRoleAccess)) {
      router.replace(user ? dashboardHomeByRole[user.role] : "/login");
    }
  }, [hasRoleAccess, isLoading, role, router, user]);

  if (isLoading || !user || !hasRoleAccess) {
    return (
      <main className="app-shell mx-auto max-w-7xl">
        <LoadingGrid />
      </main>
    );
  }

  return (
    <div className="app-shell overflow-x-hidden">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <AppSidebar role={role} items={items} />
        </div>
        {mobileOpen ? (
          <div className="fixed inset-0 z-40 bg-secondary/30 backdrop-blur-sm lg:hidden">
            <button
              aria-label="Navigatsiyani yopish"
              className="absolute inset-0"
              onClick={() => setMobileOpen(false)}
              type="button"
            />
            <div className="app-drawer-panel relative h-full w-80 max-w-[85vw] p-4">
              <AppSidebar
                role={role}
                items={items}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </div>
        ) : null}
        <div className="min-w-0 space-y-4">
          <AppTopbar title={title} onMenuClick={() => setMobileOpen(true)} />
          <main className="min-w-0 space-y-4">{children}</main>
        </div>
      </div>
    </div>
  );
}
