"use client";

import { RoleShell } from "@/components/layout/role-shell";
import { methodologistNavigation } from "@/config/navigation";

export default function MethodologistLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleShell items={methodologistNavigation} role="methodist" title="Inkluziv metodist">
      {children}
    </RoleShell>
  );
}
