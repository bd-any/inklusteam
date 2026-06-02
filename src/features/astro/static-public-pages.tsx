"use client";

import Link from "next/link";
import { BarChart3, BookOpen, FileText } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ResourcesPage() {
  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
        <section className="rounded-lg bg-[#0a1f44] p-6 text-white md:p-8">
          <h1 className="text-3xl font-semibold md:text-5xl">Resurslar</h1>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-white/80">
            Astronomiya darslari, kuzatuv yo'riqnomalari, laboratoriya shablonlari va
            xalqaro ma'lumot kataloglari bilan ishlash uchun bo'lim.
          </p>
        </section>
        <section className="grid gap-4 md:grid-cols-2">
          {[
            { title: "Laboratoriya shablonlari", icon: FileText, href: "/portfolio" },
            { title: "Kurslar", icon: BookOpen, href: "/courses" },
          ].map((item) => (
            <Card key={item.title}>
              <CardHeader>
                <item.icon className="h-5 w-5 text-accent" />
                <CardTitle>{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline">
                  <Link href={item.href}>Ochish</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </section>
      </main>
    </PublicShell>
  );
}

export function PublicAnalyticsPage() {
  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
        <section className="rounded-lg bg-[#0a1f44] p-6 text-white md:p-8">
          <h1 className="text-3xl font-semibold md:text-5xl">Tahlillar</h1>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-white/80">
            Shaxsiy ma'lumotlarsiz agregat ko'rsatkichlar tadqiqotchi panelida ko'rsatiladi.
            To'liq eksport uchun tadqiqotchi yoki admin roli kerak.
          </p>
        </section>
        <section className="grid gap-4 md:grid-cols-3">
          {[
            "Kurslar bo'yicha faollik",
            "Test natijalari taqsimoti",
            "VirtualLab topshiriqlari",
          ].map((item, index) => (
            <Card key={item}>
              <CardHeader>
                <BarChart3 className="h-5 w-5 text-accent" />
                <CardTitle>{item}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex h-28 items-end gap-2 rounded-lg bg-muted p-3">
                  {[42, 70, 55, 88, 62].map((value, barIndex) => (
                    <span
                      className="flex-1 rounded-t bg-accent"
                      key={barIndex}
                      style={{ height: `${Math.max(20, value - index * 8)}%` }}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      </main>
    </PublicShell>
  );
}
