"use client";

import { RoleShell } from "@/components/layout/role-shell";
import { researcherNavigation } from "@/config/navigation";

export default function ResearcherLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleShell items={researcherNavigation} role="researcher" title="Tadqiqotchi">
      {children}
    </RoleShell>
  );
}
