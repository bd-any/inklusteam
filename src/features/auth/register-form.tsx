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
import { registerSchema, type RegisterValues } from "@/lib/validators/forms";
import type { Role } from "@/types";

export function RegisterForm({
  role = "student",
  disabled = false,
}: {
  role?: Extract<Role, "student" | "teacher">;
  disabled?: boolean;
}) {
  const router = useRouter();
  const { register } = useAuth();
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterValues) {
    if (role !== "student") {
      return;
    }

    try {
      const user = await register(values, "student");
      toast.success("Akkaunt yaratildi. Guruh biriktirilmaguncha darslar cheklangan bo'ladi.");
      router.push(dashboardHomeByRole[user.role]);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Ro'yxatdan o'tishda xatolik yuz berdi",
      );
    }
  }

  if (role === "teacher") {
    return (
      <div className="space-y-5">
        <div className="rounded-2xl bg-muted/80 p-4 text-sm text-muted-foreground">
          O&apos;qituvchi akkauntlari faqat administrator tomonidan yaratiladi va
          faollashtiriladi.
        </div>
        <div className="rounded-2xl border border-border/70 p-4 text-sm text-muted-foreground">
          O&apos;qituvchi sifatida tizimga kirish uchun administrator bilan bog&apos;laning.
        </div>
        <Button asChild className="w-full" disabled={disabled}>
          <Link href="/login">Kirish oynasiga o'tish</Link>
        </Button>
      </div>
    );
  }

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName">Ism</Label>
          <Input id="firstName" {...form.register("firstName")} />
          {form.formState.errors.firstName ? (
            <p className="text-sm text-danger">{form.formState.errors.firstName.message}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Familiya</Label>
          <Input id="lastName" {...form.register("lastName")} />
          {form.formState.errors.lastName ? (
            <p className="text-sm text-danger">{form.formState.errors.lastName.message}</p>
          ) : null}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="registerEmail">Email</Label>
        <Input
          id="registerEmail"
          autoCapitalize="none"
          autoComplete="email"
          inputMode="email"
          {...form.register("email")}
        />
        {form.formState.errors.email ? (
          <p className="text-sm text-danger">{form.formState.errors.email.message}</p>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="registerPassword">Parol</Label>
        <PasswordInput id="registerPassword" {...form.register("password")} />
        {form.formState.errors.password ? (
          <p className="text-sm text-danger">{form.formState.errors.password.message}</p>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Parolni tasdiqlang</Label>
        <PasswordInput id="confirmPassword" {...form.register("confirmPassword")} />
        {form.formState.errors.confirmPassword ? (
          <p className="text-sm text-danger">{form.formState.errors.confirmPassword.message}</p>
        ) : null}
      </div>
      <Button className="w-full" disabled={disabled || form.formState.isSubmitting} type="submit">
        Ro&apos;yxatdan o&apos;tish
      </Button>
      <div className="text-center text-sm text-muted-foreground">
        Akkauntingiz bormi? <Link className="text-primary" href="/login">Kirish</Link>
      </div>
    </form>
  );
}
