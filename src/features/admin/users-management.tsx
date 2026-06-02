"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adminService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";
import {
  adminUserSchema,
  type AdminUserValues,
} from "@/lib/validators/forms";

const roleLabels = {
  student: "Talaba",
  teacher: "O'qituvchi",
  methodist: "Metodist",
  expert: "Ekspert",
  moderator: "Moderator",
  researcher: "Tadqiqotchi",
} as const;

function generateTemporaryPassword() {
  return `Astro${Math.random().toString(36).slice(2, 8)}!23`;
}

export function UsersManagement() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [showCreateForm, setShowCreateForm] = useState(false);

  const usersQuery = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => adminService.getUsers(),
  });

  const form = useForm<AdminUserValues>({
    resolver: zodResolver(adminUserSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      role: "teacher",
      password: generateTemporaryPassword(),
      phone: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: AdminUserValues) => adminService.createUser(values),
    onSuccess: (payload) => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      toast.success(
        `Foydalanuvchi yaratildi. Vaqtinchalik parol: ${payload.generatedPassword ?? form.getValues("password")}`,
      );
      form.reset({
        firstName: "",
        lastName: "",
        email: "",
        role: "teacher",
        password: generateTemporaryPassword(),
        phone: "",
      });
      setShowCreateForm(false);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Foydalanuvchini yaratib bo'lmadi",
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      adminService.updateUserStatus(userId, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      toast.success("Foydalanuvchi holati yangilandi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Holatni yangilab bo'lmadi");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (userId: string) => adminService.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      toast.success("Foydalanuvchi o'chirildi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Foydalanuvchini o'chirib bo'lmadi");
    },
  });

  const resetMutation = useMutation({
    mutationFn: ({ userId, password }: { userId: string; password: string }) =>
      adminService.resetUserPassword(userId, password),
    onSuccess: (_, variables) => {
      toast.success(`Yangi vaqtinchalik parol: ${variables.password}`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Parolni tiklab bo'lmadi");
    },
  });

  if (usersQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  const manageableUsers = (usersQuery.data ?? []).filter((user) => user.role !== "admin");

  return (
    <div className="space-y-4">
      <PageHeader
        title="Foydalanuvchilar"
        description="Admin akkauntlaridan tashqari foydalanuvchilarni qo'shing, bloklang, parolini tiklang yoki o'chiring."
        action={
          <Button onClick={() => setShowCreateForm((current) => !current)}>
            {showCreateForm ? "Formani yopish" : "Yangi foydalanuvchi"}
          </Button>
        }
      />

      {showCreateForm ? (
        <Card>
          <CardHeader>
            <CardTitle>Foydalanuvchi qo'shish</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4 md:grid-cols-2"
              onSubmit={form.handleSubmit((values) => createMutation.mutate(values))}
            >
              <div className="space-y-2">
                <Label htmlFor="firstName">Ism</Label>
                <Input id="firstName" {...form.register("firstName")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Familiya</Label>
                <Input id="lastName" {...form.register("lastName")} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" {...form.register("email")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Rol</Label>
                <Controller
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger id="role">
                        <SelectValue placeholder="Rolni tanlang" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Talaba</SelectItem>
                        <SelectItem value="teacher">O'qituvchi</SelectItem>
                        <SelectItem value="methodist">Metodist</SelectItem>
                        <SelectItem value="expert">Ekspert</SelectItem>
                        <SelectItem value="moderator">Moderator</SelectItem>
                        <SelectItem value="researcher">Tadqiqotchi</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefon</Label>
                <Input id="phone" {...form.register("phone")} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="password">Vaqtinchalik parol</Label>
                <PasswordInput id="password" {...form.register("password")} />
              </div>
              <div className="flex flex-wrap gap-2 md:col-span-2">
                <Button disabled={createMutation.isPending} type="submit">
                  {createMutation.isPending ? "Saqlanmoqda..." : "Foydalanuvchini yaratish"}
                </Button>
                <Button
                  onClick={() => form.setValue("password", generateTemporaryPassword())}
                  type="button"
                  variant="outline"
                >
                  Parolni yangilash
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Foydalanuvchilar jadvali</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {manageableUsers.length ? (
            <table className="min-w-full text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-3 pr-4">Foydalanuvchi</th>
                  <th className="py-3 pr-4">Rol</th>
                  <th className="py-3 pr-4">Holat</th>
                  <th className="py-3 pr-4">Telefon</th>
                  <th className="py-3 pr-4">Amallar</th>
                </tr>
              </thead>
              <tbody>
                {manageableUsers.map((user) => (
                  <tr className="border-t border-border/70" key={user.id}>
                    <td className="py-4 pr-4">
                      <p className="font-medium">{user.fullName}</p>
                      <p className="text-muted-foreground">{user.email}</p>
                    </td>
                    <td className="py-4 pr-4">
                      <Badge variant="primary">
                        {roleLabels[user.role as keyof typeof roleLabels] ?? user.role}
                      </Badge>
                    </td>
                    <td className="py-4 pr-4">
                      <Badge variant={user.isActive === false ? "warning" : "success"}>
                        {user.isActive === false ? "Bloklangan" : "Faol"}
                      </Badge>
                    </td>
                    <td className="py-4 pr-4 text-muted-foreground">{user.phone || "—"}</td>
                    <td className="py-4 pr-4">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          disabled={statusMutation.isPending || user.id === currentUser?.id}
                          onClick={() =>
                            statusMutation.mutate({
                              userId: user.id,
                              isActive: user.isActive === false,
                            })
                          }
                          size="sm"
                          variant="outline"
                        >
                          {user.isActive === false ? "Faollashtirish" : "Bloklash"}
                        </Button>
                        <Button
                          disabled={resetMutation.isPending}
                          onClick={() =>
                            resetMutation.mutate({
                              userId: user.id,
                              password: generateTemporaryPassword(),
                            })
                          }
                          size="sm"
                          variant="outline"
                        >
                          Parolni tiklash
                        </Button>
                        <Button
                          disabled={deleteMutation.isPending || user.id === currentUser?.id}
                          onClick={() => deleteMutation.mutate(user.id)}
                          size="sm"
                          variant="danger"
                        >
                          {user.id === currentUser?.id ? "O'zingizni o'chira olmaysiz" : "O'chirish"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState
              embedded
              title="Foydalanuvchilar topilmadi"
              description="Admin tomonidan yaratilgan foydalanuvchilar shu yerda ko'rinadi."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
