"use client";

import Link from "next/link";
import { FlaskConical } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const labTitles = [
  "Fizikaviy kattaliklarni o‘lchash va xatoliklarni hisoblash",
  "Ampermetrning o‘lchash chegarasini orttirish",
  "Oddiy mexanizmlarning FIKini aniqlash",
  "Prujinali mayatnik tebranma harakati",
  "Elektrolitlarning elektr o‘tkazuvchanligi",
  "Sirpanish ishqalanish koeffitsiyenti",
  "Puazeyl usuli bilan yopishqoqlik",
  "Yarimo‘tkazgichli diod o‘tkazuvchanligi",
  "Isitkich asbobining FIKini aniqlash",
  "Tok manbalarining FIKini aniqlash",
];

export function VirtualLabContent() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
      <section className="rounded-lg bg-slate-950 p-6 text-white md:p-8">
        <Badge className="bg-white/10 text-white" variant="neutral">
          Virtual laboratoriya
        </Badge>
        <h1 className="mt-4 text-3xl font-semibold md:text-5xl">
          InkluSteam.uz fizikadan interaktiv laboratoriyalar
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-white/75 md:text-base">
          To‘liq simulyatsiyalar, natija saqlash, o‘qituvchi tekshiruvi va testga o‘tish
          faqat tizimga kirgan foydalanuvchilar uchun ishlaydi.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/login">Tizimga kirish</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/register">Ro‘yxatdan o‘tish</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {labTitles.map((title, index) => (
          <Card key={title}>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <Badge variant="neutral">Lab {index + 1}</Badge>
                <FlaskConical className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-lg">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                Nazariya, formula, interaktiv parametrlar, o‘lchash jadvali, xulosa va bog‘langan
                test bilan ishlaydi.
              </p>
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}

export function VirtualLabPage() {
  return (
    <PublicShell>
      <VirtualLabContent />
    </PublicShell>
  );
}
