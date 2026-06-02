"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { dashboardHomeByRole } from "@/config/navigation";
import { useAuth } from "@/lib/providers/auth-provider";
import { loginSchema, type LoginValues } from "@/lib/validators/forms";

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const { login } = useAuth();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginValues) {
    try {
      const user = await login(values);
      toast.success("Muvaffaqiyatli kirildi");
      router.push(redirectTo ?? dashboardHomeByRole[user.role]);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Kirishda xatolik yuz berdi",
      );
    }
  }

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          autoComplete="username"
          autoCapitalize="none"
          inputMode="email"
          placeholder="Email"
          {...form.register("email")}
        />
        {form.formState.errors.email ? (
          <p className="text-sm text-danger">{form.formState.errors.email.message}</p>
        ) : null}
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Parol</Label>
          <Link className="text-sm text-primary" href="/forgot-password">
            Parolni unutdingizmi?
          </Link>
        </div>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          placeholder="Parol"
          {...form.register("password")}
        />
        {form.formState.errors.password ? (
          <p className="text-sm text-danger">
            {form.formState.errors.password.message}
          </p>
        ) : null}
      </div>
  
      <Button className="w-full" disabled={form.formState.isSubmitting} type="submit">
        {form.formState.isSubmitting ? "Tekshirilmoqda..." : "Kirish"}
      </Button>

      <div className="text-center text-sm text-muted-foreground">Akkauntingiz yo&apos;qmi? <a className="text-primary" href="/register/student">Ro&apos;yxatdan o&apos;ting</a></div>
    </form>
  );
}
