"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminService, roleDashboardService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";

export function AdminDashboard() {
  const { user } = useAuth();
  const dashboardQuery = useQuery({
    queryKey: ["admin-dashboard", user?.id],
    queryFn: () => adminService.getDashboard(),
    enabled: Boolean(user?.id),
  });
  const analyticsQuery = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: () => roleDashboardService.getAnalytics(),
    enabled: Boolean(user?.id),
  });

  if (dashboardQuery.isLoading || !dashboardQuery.data) {
    return <LoadingGrid />;
  }

  const data = dashboardQuery.data;
  const metricValue = (value: unknown) => (typeof value === "number" || typeof value === "string" ? value : 0);

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Admin paneli"
        title={`InkluSteam.uz nazorati: ${data.user.fullName}`}
        description="Foydalanuvchilar, kurslar, moderatsiya, tahlillar, AI kuzatuvi va integratsiyalar."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/admin/users">Foydalanuvchilar</Link>
            </Button>
            <Button>
              <Link className="text-sm" href="/admin/courses">Kurslar</Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {data.stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card>
          <CardHeader>
            <CardTitle>Platforma holati</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.platformActivity.length ? data.platformActivity.map((item) => (
              <div className="min-w-0 rounded-lg border border-border bg-muted/40 p-4" key={item.label}>
                <p className="truncate text-sm text-muted-foreground">{item.label}</p>
                <p className="mt-2 break-words text-2xl font-semibold">{item.value}</p>
              </div>
            )) : (
              <EmptyState embedded title="Tahlil ma'lumoti yo'q" description="Server yig'ma ma'lumotlarni qaytarganda ko'rinadi." />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Integratsiyalar holati</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {["AI provider", "Audit jurnali", "Fayl ombori", "Xavfsizlik filtrlari"].map((item) => (
              <div className="flex items-center justify-between rounded-lg border border-border p-3" key={item}>
                <span className="text-sm font-medium">{item}</span>
                <Badge variant="primary">Tayyor</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Foydalanuvchilar boshqaruvi", href: "/admin/users", value: data.totalUsers ?? 0 },
          { title: "Modullar boshqaruvi", href: "/admin/courses", value: data.platformActivity[0]?.value ?? 0 },
          { title: "Moderatsiya navbati", href: "/admin/moderation", value: "Kutilmoqda" },
          { title: "Integratsiyalar holati", href: "/admin/ai-settings", value: "Tayyor" },
        ].map((item) => (
          <Card key={item.title}>
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-2xl font-semibold">{item.value}</p>
              <Button asChild variant="outline">
                <Link href={item.href}>Ochish</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Platforma ko'rsatkichlari</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.platformActivity.length ? data.platformActivity.map((item) => (
              <div className="flex min-w-0 flex-wrap justify-between gap-2 rounded-lg bg-muted p-3 text-sm" key={item.label}>
                <span className="min-w-0 truncate">{item.label}</span>
                <strong className="break-words">{item.value}</strong>
              </div>
            )) : (
              <EmptyState embedded title="Tahlil ma'lumoti yo'q" description="Server yig'ma ma'lumotlarni qaytarganda ko'rinadi." />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Xavfsizlik va audit</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p className="rounded-lg border border-border p-3">Audit jurnali administrator xizmatidan olinadi.</p>
            <p className="rounded-lg border border-border p-3">AI qarorlari auditi uchun bo'lim ajratilgan.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Zaxiralash va sozlamalar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Zaxiralash, so'rov cheklovi va platforma sozlamalari uchun boshqaruv bo'limi ajratilgan.
            </p>
            <Button asChild variant="outline">
              <Link href="/admin/settings">Sozlamalar</Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Yig'ma tahlillar</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {analyticsQuery.isLoading ? (
            <EmptyState embedded title="Yuklanmoqda" description="Tahlil ko'rsatkichlari tayyorlanmoqda." />
          ) : (
            [
              {
                label: "Kurslar",
                value: metricValue(analyticsQuery.data?.coursesCount),
              },
              {
                label: "Ro'yxatdan o'tishlar",
                value: metricValue(analyticsQuery.data?.enrollmentsCount),
              },
              {
                label: "Yakunlangan testlar",
                value: metricValue(analyticsQuery.data?.completedAttemptsCount),
              },
              {
                label: "Foydalanuvchilar",
                value: metricValue(analyticsQuery.data?.usersCount),
              },
            ].map((item) => (
              <div className="rounded-lg border border-border bg-muted/40 p-4" key={item.label}>
                <p className="text-sm text-muted-foreground">{item.label}</p>
                <p className="mt-2 text-2xl font-semibold text-foreground">{item.value}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
