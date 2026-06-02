"use client";

import { RoleShell } from "@/components/layout/role-shell";
import { teacherNavigation } from "@/config/navigation";

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleShell items={teacherNavigation} role="teacher" title="O'qituvchi paneli">
      {children}
    </RoleShell>
  );
}
