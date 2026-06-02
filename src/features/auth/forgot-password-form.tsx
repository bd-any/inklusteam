"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function ForgotPasswordForm() {
  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="space-y-3 p-5">
          <h3 className="text-lg font-semibold">Parolni tiklash administrator orqali amalga oshiriladi</h3>
          <p className="text-sm leading-6 text-muted-foreground">
            buning uchun support@inklusteam.uz ga bog&apos;laning
          </p>
        </CardContent>
      </Card>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button>
          <Link className="text-sm" href="/login">Kirish sahifasiga qaytish</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/register/student">Ro&apos;yxatdan o&apos;tish</Link>
        </Button>
      </div>
    </div>
  );
}
