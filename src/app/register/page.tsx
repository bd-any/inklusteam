import type { Metadata } from "next";

import { AuthShell } from "@/features/auth/auth-shell";
import { RegisterRoleSelector } from "@/features/auth/register-role-selector";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Ro'yxatdan o'tish",
  description: "Talabalar uchun ochiq ro'yxatdan o'tish va o'qituvchilar uchun administrator orqali kirish tartibi.",
  path: "/register/student",
});

export default function RegisterPage() {
  return (
    <AuthShell
      title="Ro'yxatdan o'tish"
      description="Talaba sifatida akkaunt oching."
    >
      <RegisterRoleSelector />
    </AuthShell>
  );
}
