"use client";

import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { teacherService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";

export function TeacherStatistics() {
  const { user } = useAuth();
  const dashboardQuery = useQuery({
    queryKey: ["teacher-dashboard", user?.id],
    queryFn: () => teacherService.getDashboard(),
    enabled: Boolean(user?.id),
  });

  if (dashboardQuery.isLoading || !dashboardQuery.data) {
    return <LoadingGrid count={2} />;
  }

  const { data } = dashboardQuery;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Statistika"
        description="Guruhlar, test natijalari va eng faol darslar bo'yicha haqiqiy ko'rsatkichlar."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {data.stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Guruh natijalari</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.groupsOverview?.length ? (
              data.groupsOverview.map((group) => (
                <div className="rounded-2xl border border-border/70 p-4" key={group.id}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{group.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {group.studentCount} talaba
                      </p>
                    </div>
                    <Badge variant="primary">{group.averageProgress}%</Badge>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                embedded
                title="Guruh statistikasi yo'q"
                description="Guruhlar yaratilganda ko'rsatkichlar shu yerda ko'rinadi."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>So'nggi test natijalari</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentResults?.length ? (
              data.recentResults.map((result) => (
                <div className="rounded-2xl border border-border/70 p-4" key={result.id}>
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-semibold">{result.title}</p>
                      <p className="text-sm text-muted-foreground">{result.courseTitle}</p>
                    </div>
                    <Badge variant={typeof result.score === "number" ? "success" : "warning"}>
                      {typeof result.score === "number"
                        ? `${result.score}/${result.maxScore}`
                        : "Jarayonda"}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                embedded
                title="Natijalar yo'q"
                description="Talabalar testlarni topshirganda shu yerda ko'rsatiladi."
              />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ko'p yakunlangan darslar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.topLessons?.length ? (
            data.topLessons.map((item) => (
              <div className="rounded-2xl border border-border/70 p-4" key={item.id}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.courseTitle}</p>
                  </div>
                  <Badge variant="success">{item.progress} yakunlash</Badge>
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              embedded
              title="Dars statistikasi yo'q"
              description="Talabalar o'zlashtirish ko'rsatkichlari to'planganda bu ro'yxat to'ldiriladi."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
