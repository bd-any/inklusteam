import type { Metadata } from "next";

import { AuthShell } from "@/features/auth/auth-shell";
import { TeacherRegisterGate } from "@/features/auth/teacher-register-gate";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "O'qituvchi akkaunti",
  description: "O'qituvchi akkauntlari administrator tomonidan yaratiladigan InkluSteam.uz kirish oqimi.",
  path: "/register/teacher",
});

export default function TeacherRegisterPage() {
  return (
    <AuthShell
      title="O'qituvchi akkaunti"
      description="O'qituvchi hisobi administrator tomonidan yaratiladi va faollashtiriladi."
    >
      <TeacherRegisterGate />
    </AuthShell>
  );
}
