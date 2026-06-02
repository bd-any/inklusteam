"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { studentService } from "@/lib/api/services";
import type { DashboardStat } from "@/types";

function getLessonStatusLabel(status: string) {
  if (status === "completed") return "Yakunlangan";
  if (status === "in-progress" || status === "in_progress") return "Jarayonda";
  return "Kutilmoqda";
}

export function StudentStatistics() {
  const statisticsQuery = useQuery({
    queryKey: ["student-statistics"],
    queryFn: () => studentService.getStatistics(),
  });

  const summaryStats = useMemo<DashboardStat[]>(() => {
    const data = statisticsQuery.data;

    return [
      {
        label: "Biriktirilgan darslar",
        value: `${data?.assignedLessons ?? 0}`,
        change: "Jami darslar",
        tone: "primary",
      },
      {
        label: "Yakunlangan",
        value: `${data?.completedLessons ?? 0}`,
        change: "To'liq o'zlashtirilgan",
        tone: "success",
      },
      {
        label: "Jarayonda",
        value: `${data?.inProgressLessons ?? 0}`,
        change: "Davom etayotgan darslar",
        tone: "warning",
      },
      {
        label: "O'rtacha ball",
        value: `${data?.averageScore ?? 0}%`,
        change: "Yakunlangan testlar bo'yicha",
        tone: (data?.averageScore ?? 0) >= 70 ? "success" : "primary",
      },
    ];
  }, [statisticsQuery.data]);

  if (statisticsQuery.isLoading || !statisticsQuery.data) {
    return <LoadingGrid count={2} />;
  }

  const data = statisticsQuery.data;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Statistika"
        description="Dars holati va test natijalari bo'yicha real ko'rsatkichlar."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {summaryStats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Test natijalari</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {data.testResults.length ? (
              <table className="min-w-full text-left text-sm">
                <thead className="text-muted-foreground">
                  <tr>
                    <th className="py-3 pr-4">Test</th>
                    <th className="py-3 pr-4">Ball</th>
                    <th className="py-3 pr-4">Savollar</th>
                    <th className="py-3 pr-4">Sana</th>
                  </tr>
                </thead>
                <tbody>
                  {data.testResults.map((item) => (
                    <tr className="border-t border-border/70" key={item.id}>
                      <td className="py-3 pr-4 font-medium">{item.testTitle}</td>
                      <td className="py-3 pr-4">{item.score}%</td>
                      <td className="py-3 pr-4">{item.totalQuestions}</td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {item.submittedAt
                          ? new Date(item.submittedAt).toLocaleDateString("uz-UZ")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState
                embedded
                title="Test natijalari yo'q"
                description="Testlarni yakunlaganingizdan so'ng natijalar shu yerda ko'rinadi."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dars holati</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {data.lessonStatusTable.length ? (
              <table className="min-w-full text-left text-sm">
                <thead className="text-muted-foreground">
                  <tr>
                    <th className="py-3 pr-4">Dars</th>
                    <th className="py-3 pr-4">Holat</th>
                    <th className="py-3 pr-4">O'zlashtirish</th>
                    <th className="py-3 pr-4">Yangilangan</th>
                  </tr>
                </thead>
                <tbody>
                  {data.lessonStatusTable.map((item) => (
                    <tr className="border-t border-border/70" key={item.lessonId}>
                      <td className="py-3 pr-4 font-medium">{item.title}</td>
                      <td className="py-3 pr-4">{getLessonStatusLabel(item.status)}</td>
                      <td className="py-3 pr-4">{item.progressPercent}%</td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {item.updatedAt
                          ? new Date(item.updatedAt).toLocaleDateString("uz-UZ")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState
                embedded
                title="Dars holati yo'q"
                description="Biriktirilgan darslar paydo bo'lganda jadval to'ldiriladi."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
