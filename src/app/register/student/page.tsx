import type { Metadata } from "next";

import { AuthShell } from "@/features/auth/auth-shell";
import { RegisterForm } from "@/features/auth/register-form";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Talaba akkaunti",
  description: "Talabalar uchun InkluSteam.uz ochiq ro'yxatdan o'tish sahifasi.",
  path: "/register/student",
});

export default function StudentRegisterPage() {
  return (
    <AuthShell
      title="Talaba akkaunti"
      description="Talaba sifatida akkaunt yarating."
    >
      <RegisterForm role="student" />
    </AuthShell>
  );
}
