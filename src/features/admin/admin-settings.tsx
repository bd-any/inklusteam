"use client";

import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { authService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/lib/validators/forms";

export function AdminSettings() {
  const { user } = useAuth();
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: ChangePasswordValues) => authService.changePassword(values),
    onSuccess: () => {
      toast.success("Parol yangilandi");
      form.reset();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Parolni yangilab bo'lmadi");
    },
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Sozlamalar"
        description="Administrator paroli va tizim haqidagi asosiy ma'lumotlar."
      />

      <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Parolni o'zgartirish</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            >
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Joriy parol</Label>
                <PasswordInput id="currentPassword" {...form.register("currentPassword")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">Yangi parol</Label>
                <PasswordInput id="newPassword" {...form.register("newPassword")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Yangi parolni tasdiqlang</Label>
                <PasswordInput id="confirmPassword" {...form.register("confirmPassword")} />
              </div>
              <Button disabled={mutation.isPending} type="submit">
                {mutation.isPending ? "Saqlanmoqda..." : "Parolni yangilash"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tizim ma'lumoti</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-muted/70 p-4">
              <p className="text-sm text-muted-foreground">Loyiha nomi</p>
              <p className="mt-1 text-lg font-semibold">InkluSteam.uz</p>
            </div>
            <div className="rounded-lg bg-muted/70 p-4">
              <p className="text-sm text-muted-foreground">Joriy administrator</p>
              <p className="mt-1 text-lg font-semibold">{user?.fullName ?? "—"}</p>
              <p className="text-sm text-muted-foreground">{user?.email ?? "—"}</p>
            </div>
            <div className="rounded-lg bg-muted/70 p-4">
              <p className="text-sm text-muted-foreground">Frontend kirish nuqtasi</p>
              <Input readOnly value={process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/proxy"} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
