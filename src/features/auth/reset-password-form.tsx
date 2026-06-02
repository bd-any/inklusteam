"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function ResetPasswordForm() {
  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="space-y-3 p-5">
          <h3 className="text-lg font-semibold">Parolni tiklash admin nazoratida</h3>
          <p className="text-sm leading-6 text-muted-foreground">
            Bu frontend token yoki email yuborilgan oqimlarni endi ko&apos;rsatmaydi.
            Parolni tiklash uchun administrator bilan bog&apos;laning.
          </p>
        </CardContent>
      </Card>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button>
          <Link className="text-sm" href="/login">Kirish sahifasiga qaytish</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/forgot-password">Qo&apos;shimcha ko&apos;rsatma</Link>
        </Button>
      </div>
    </div>
  );
}
