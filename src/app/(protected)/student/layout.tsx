"use client";

import { RoleShell } from "@/components/layout/role-shell";
import { studentNavigation } from "@/config/navigation";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleShell items={studentNavigation} role="student" title="Talaba paneli">
      {children}
    </RoleShell>
  );
}
