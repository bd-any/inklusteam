"use client";

import { RoleShell } from "@/components/layout/role-shell";
import { adminNavigation } from "@/config/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleShell items={adminNavigation} role="admin" title="Admin paneli">
      {children}
    </RoleShell>
  );
}
