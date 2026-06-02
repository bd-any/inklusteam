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
import { Progress } from "@/components/ui/progress";
import { labsService, portfolioService, teacherService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";

const createLinks = [
  { label: "Kurs yaratish", href: "/teacher/courses/new" },
  { label: "Modul yaratish", href: "/teacher/builder" },
  { label: "Quiz yaratish", href: "/teacher/tests" },
  { label: "Lab topshiriq", href: "/teacher/labs" },
];

export function TeacherDashboard() {
  const { user } = useAuth();
  const dashboardQuery = useQuery({
    queryKey: ["teacher-dashboard", user?.id],
    queryFn: () => teacherService.getDashboard(),
    enabled: Boolean(user?.id),
  });
  const coursesQuery = useQuery({
    queryKey: ["teacher-courses", user?.id],
    queryFn: () => teacherService.getCourses(),
    enabled: Boolean(user?.id),
  });
  const labsQuery = useQuery({
    queryKey: ["teacher-lab-submissions", user?.id],
    queryFn: () => labsService.listSubmissions(),
    enabled: Boolean(user?.id),
  });
  const portfolioQuery = useQuery({
    queryKey: ["teacher-portfolio-items", user?.id],
    queryFn: () => portfolioService.listAll(),
    enabled: Boolean(user?.id),
  });

  if (dashboardQuery.isLoading || !dashboardQuery.data) {
    return <LoadingGrid />;
  }

  const data = dashboardQuery.data;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="O'qituvchi paneli"
        title={`Fizika modullari: ${data.user.fullName}`}
        description="Modul, virtual laboratoriya, mikro-quiz, rubrika, portfolio va qisqa monitoring."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/teacher/submissions">Topshiriqlar</Link>
            </Button>
            <Button>
              <Link className="text-sm" href="/teacher/courses/new">Yangi kurs</Link>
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
            <CardTitle>Mening kurslarim</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {coursesQuery.data?.length ? (
              coursesQuery.data.slice(0, 5).map((course) => (
                <div className="rounded-lg border border-border p-4" key={course.id}>
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold">{course.title}</p>
                      <p className="text-sm text-muted-foreground">{course.modules.length} modul</p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/teacher/courses/${course.id}`}>Tahrirlash</Link>
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState embedded title="Kurs yo'q" description="Yangi kurs yaratilganda shu yerda ko'rinadi." />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Yaratish</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {createLinks.map((item) => (
              <Button asChild className="justify-start" key={item.href} variant="outline">
                <Link href={item.href}>{item.label}</Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Talabalar topshiriqlari</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-lg border border-border p-3">
              Lab hisobotlar: <strong>{labsQuery.data?.length ?? 0}</strong>
            </div>
            <div className="rounded-lg border border-border p-3">
              Portfolio ishlari: <strong>{portfolioQuery.data?.length ?? 0}</strong>
            </div>
            <Button asChild variant="outline">
              <Link href="/teacher/submissions">Ko'rib chiqish</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Guruh faolligi va xavf ko'rsatkichi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.groupsOverview?.length ? data.groupsOverview.slice(0, 4).map((group) => (
              <div className="rounded-lg border border-border p-3" key={group.id}>
                <div className="flex justify-between text-sm">
                  <span>{group.title}</span>
                  <strong>{group.averageProgress}%</strong>
                </div>
                <Progress className="mt-2" value={group.averageProgress} />
              </div>
            )) : (
              <EmptyState embedded title="Guruh ma'lumoti yo'q" description="Guruhlar biriktirilganda faollik ko'rsatkichi chiqadi." />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Xavfdagi talabalar va ko'p uchraydigan xatolar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.atRiskStudents.length ? data.atRiskStudents.map((item) => (
              <div className="rounded-lg border border-border p-3" key={item.id}>
                <div className="flex justify-between gap-3">
                  <p className="font-medium">{item.name}</p>
                  <Badge variant="warning">Xavf</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{item.reason}</p>
              </div>
            )) : (
              <EmptyState embedded title="Xavf ro'yxati bo'sh" description="Past o'zlashtirish yoki topshirilmagan laboratoriya ishlari aniqlansa to'ldiriladi." />
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Modul samaradorligi va eksport</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {[
            ["Eng ko'p tugatilgan darslar", data.topLessons?.length ?? 0],
            ["Baholashlar", data.assessmentCount ?? 0],
            ["Eksport hisoboti", "Kutilmoqda"],
          ].map(([label, value]) => (
            <div className="rounded-lg border border-border p-4" key={label}>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-semibold">{value}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
