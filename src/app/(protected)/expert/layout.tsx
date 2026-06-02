"use client";

import { RoleShell } from "@/components/layout/role-shell";
import { expertNavigation } from "@/config/navigation";

export default function ExpertLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleShell items={expertNavigation} role="expert" title="Metodist / ekspert">
      {children}
    </RoleShell>
  );
}
