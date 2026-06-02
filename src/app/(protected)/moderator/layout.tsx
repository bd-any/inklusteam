"use client";

import { RoleShell } from "@/components/layout/role-shell";
import { moderatorNavigation } from "@/config/navigation";

export default function ModeratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleShell items={moderatorNavigation} role="moderator" title="Moderator">
      {children}
    </RoleShell>
  );
}
