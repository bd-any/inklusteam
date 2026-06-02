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
import { certificatesService, labsService, monitoringService, portfolioService, studentService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";
import { formatDate } from "@/lib/utils";

function getRiskLabel(level: "low" | "medium" | "high" | undefined) {
  return level === "high" ? "Yuqori" : level === "medium" ? "O'rta" : "Past";
}

export function StudentDashboard() {
  const { user } = useAuth();
  const dashboardQuery = useQuery({
    queryKey: ["student-dashboard", user?.id],
    queryFn: () => studentService.getDashboard(),
    enabled: Boolean(user?.id),
  });
  const monitoringQuery = useQuery({
    queryKey: ["student-monitoring", user?.id],
    queryFn: async () => {
      const [profile, risk, recommendations] = await Promise.all([
        monitoringService.getProfile(),
        monitoringService.getRiskScore(),
        monitoringService.getRecommendations(),
      ]);
      return { profile, risk, recommendations };
    },
    enabled: Boolean(user?.id),
  });
  const labsQuery = useQuery({
    queryKey: ["student-labs", user?.id],
    queryFn: () => labsService.listMine(),
    enabled: Boolean(user?.id),
  });
  const portfolioQuery = useQuery({
    queryKey: ["student-portfolio", user?.id],
    queryFn: () => portfolioService.listMine(),
    enabled: Boolean(user?.id),
  });
  const certificatesQuery = useQuery({
    queryKey: ["student-certificates", user?.id],
    queryFn: () => certificatesService.listMine(),
    enabled: Boolean(user?.id),
  });

  if (dashboardQuery.isLoading || !dashboardQuery.data) {
    return <LoadingGrid />;
  }

  const data = dashboardQuery.data;
  const heatmap = monitoringQuery.data?.profile.heatmap ?? {};
  const weakTopics = monitoringQuery.data?.profile.weakTopics ?? [];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Talaba paneli"
        title={`Salom, ${data.user.fullName}`}
        description="Kurs o'zlashtirilishi, zaif mavzular, AI tavsiyalari, laboratoriya ishlari, portfolio va sertifikatlar."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/diagnostics">Diagnostika</Link>
            </Button>
            <Button>
              <Link className="text-sm" href="/courses">Kurslar</Link>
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
            <CardTitle>Biriktirilgan kurslar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.courses.length ? (
              data.courses.map((course) => (
                <div className="rounded-lg border border-border p-4" key={course.id}>
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold">{course.title}</p>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{course.description}</p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/student/courses/${course.id}`}>Ochish</Link>
                    </Button>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <Progress value={course.progress} />
                    <span className="w-12 text-right text-sm font-semibold">{course.progress}%</span>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                embedded
                title="Hozircha kurs yo'q"
                description="Kursga yozilganda yoki guruh orqali biriktirilganda shu yerda ko'rinadi."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI kuzatuvi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-border p-4">
              <p className="text-sm text-muted-foreground">Xavf ko'rsatkichi</p>
              <p className="mt-1 text-3xl font-semibold">
                {monitoringQuery.data?.risk.riskScore ?? 0}%
              </p>
              <Badge className="mt-2" variant={(monitoringQuery.data?.risk.level ?? "low") === "high" ? "danger" : "primary"}>
                {getRiskLabel(monitoringQuery.data?.risk.level)}
              </Badge>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Zaif mavzular</p>
              <div className="flex flex-wrap gap-2">
                {weakTopics.length ? weakTopics.map((topic) => (
                  <Badge key={topic} variant="warning">{topic}</Badge>
                )) : <span className="text-sm text-muted-foreground">Aniqlanmadi</span>}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Faollik xaritasi</p>
              <div className="grid grid-cols-4 gap-2">
                {Object.entries(heatmap).length ? Object.entries(heatmap).map(([topic, value]) => (
                  <div className="rounded-md bg-muted p-2 text-xs" key={topic}>
                    <div className="h-10 rounded bg-accent" style={{ opacity: Math.min(1, 0.25 + Number(value) / 10) }} />
                    <p className="mt-1 truncate">{topic}</p>
                  </div>
                )) : Array.from({ length: 8 }).map((_, index) => (
                  <div className="h-14 rounded-md bg-muted" key={index} />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>AI tavsiyalar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {monitoringQuery.data?.recommendations.length ? (
              monitoringQuery.data.recommendations.slice(0, 4).map((item) => (
                <div className="rounded-lg border border-border p-3" key={item.id ?? item._id ?? item.title}>
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))
            ) : (
              <EmptyState embedded title="Tavsiya yo'q" description="Faollik paydo bo'lganda tavsiyalar chiqadi." />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Yaqin muddatlar va quiz natijalari</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.upcomingAssignments.length ? data.upcomingAssignments.map((assignment) => (
              <div className="rounded-lg border border-border p-3" key={assignment.id}>
                <p className="font-medium">{assignment.title}</p>
                <p className="text-sm text-muted-foreground">Muddat: {formatDate(assignment.dueDate)}</p>
              </div>
            )) : (
              <EmptyState embedded title="Muddat yo'q" description="Yangi quiz yoki lab muddatlari shu yerda chiqadi." />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lab, portfolio va sertifikat</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <div className="rounded-lg border border-border p-3">
              Lab topshiriqlar: <strong>{labsQuery.data?.length ?? 0}</strong>
            </div>
            <div className="rounded-lg border border-border p-3">
              Portfolio ishlari: <strong>{portfolioQuery.data?.length ?? 0}</strong>
            </div>
            <div className="rounded-lg border border-border p-3">
              Sertifikatlar: <strong>{certificatesQuery.data?.length ?? 0}</strong>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
