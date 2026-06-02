import type { Metadata } from "next";

import { AuthShell } from "@/features/auth/auth-shell";
import { ResetPasswordForm } from "@/features/auth/reset-password-form";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Parolni tiklash",
  description: "Parolni tiklash bo'yicha administrator bilan bog'lanish sahifasi.",
  path: "/reset-password",
});

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Parolni tiklash"
      description="Parolni tiklash uchun administrator bilan bog'laning."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
