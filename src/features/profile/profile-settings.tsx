"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/providers/auth-provider";
import {
  profileSchema,
  type ProfileValues,
} from "@/lib/validators/forms";

export function ProfileSettings() {
  const { user, updateProfile } = useAuth();

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      phone: user?.phone ?? "",
    },
    values: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      phone: user?.phone ?? "",
    },
  });

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Profil"
        title="Profil va sozlamalar"
        description="Asosiy profil ma'lumotlari va tizim ichidagi bildirishnomalarni boshqaring."
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Profil ma'lumotlari</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit(async (values) => {
                await updateProfile(values);
                toast.success("Profil yangilandi");
              })}
            >
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Ism</Label>
                  <Input id="firstName" {...form.register("firstName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Familiya</Label>
                  <Input id="lastName" {...form.register("lastName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefon</Label>
                  <Input id="phone" {...form.register("phone")} />
                </div>
              </div>
              <Button type="submit">Saqlash</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Bildirishnoma</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="notifications">Bildirishnomalar rejimi</Label>
              <div className="rounded-2xl border border-border/70 bg-muted/50 p-4 text-sm text-muted-foreground">
                Tizim ichidagi bildirishnomalarni ko'rish va boshqarish uchun{" "}
                <Link className="font-semibold text-primary" href="/student/notifications">
                  bildirishnomalar sahifasiga
                </Link>{" "}
                o&apos;ting.
              </div>
            </div>
            <div className="rounded-2xl bg-muted/70 p-4 text-sm leading-6 text-muted-foreground">
              Profil sahifasi faqat foydalanuvchiga kerak bo&apos;lgan maydonlarni saqlaydi. Interfeys
              to&apos;liq o&apos;zbek tilida ishlaydi.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
