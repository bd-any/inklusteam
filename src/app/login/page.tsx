import type { Metadata } from "next";

import { AuthShell } from "@/features/auth/auth-shell";
import { LoginForm } from "@/features/auth/login-form";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Kirish",
  description: "InkluSteam.uz platformasiga yagona kirish oynasi orqali tizimga kiring.",
  path: "/login",
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const { redirect } = await searchParams;

  return (
    <AuthShell
      title="Tizimga kirish"
      description="Email va parolingizni kiriting."
    >
      <LoginForm redirectTo={redirect} />
    </AuthShell>
  );
}
