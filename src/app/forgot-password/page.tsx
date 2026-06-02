import type { Metadata } from "next";

import { AuthShell } from "@/features/auth/auth-shell";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Parolni tiklash",
  description: "Parolni tiklash bo'yicha administrator bilan bog'lanish sahifasi.",
  path: "/forgot-password",
});

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Parolni tiklash"
      description="Parolni tiklash uchun administrator bilan bog'laning."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
