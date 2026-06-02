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
  const hasRoleAccess = Boolean(user) && user?.role === role;
  const fallbackHref = user ? dashboardHomeByRole[user.role] ?? "/login" : "/login";

  useEffect(() => {
    if (!isLoading && (!user || !hasRoleAccess)) {
      router.replace(fallbackHref);
    }
  }, [fallbackHref, hasRoleAccess, isLoading, router, user]);

  if (isLoading || !user || !hasRoleAccess) {
    return (
      <main className="app-shell">
        <LoadingGrid />
      </main>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <div className="lg:grid lg:min-h-screen lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <div className="sticky top-0 h-screen">
            <AppSidebar role={role} items={items} />
          </div>
        </div>
        {mobileOpen ? (
          <div className="fixed inset-0 z-40 bg-secondary/30 backdrop-blur-sm lg:hidden">
            <button
              aria-label="Navigatsiyani yopish"
              className="absolute inset-0"
              onClick={() => setMobileOpen(false)}
              type="button"
            />
            <div className="app-drawer-panel relative h-full w-80 max-w-[85vw] p-0">
              <AppSidebar
                role={role}
                items={items}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </div>
        ) : null}
        <div className="app-shell min-w-0 space-y-4 lg:px-6 xl:px-8">
          <AppTopbar title={title} onMenuClick={() => setMobileOpen(true)} />
          <main className="min-w-0 space-y-4">{children}</main>
        </div>
      </div>
    </div>
  );
}
