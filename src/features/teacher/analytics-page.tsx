"use client";

import { useQuery } from "@tanstack/react-query";

import { AnalyticsAreaChart } from "@/components/charts/analytics-area-chart";
import { AnalyticsBarChart } from "@/components/charts/analytics-bar-chart";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { teacherService } from "@/lib/api/services";

export function TeacherAnalyticsPage() {
  const { data } = useQuery({
    queryKey: ["teacher-analytics"],
    queryFn: () => teacherService.getAnalytics(),
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Talaba tahlillari"
        description="Faollik va kurs holati bo'yicha tushunarli ko'rinish."
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <AnalyticsAreaChart data={data?.engagement ?? []} title="Haftalik faollik" />
        <AnalyticsBarChart
          color="#2563eb"
          data={data?.courseHealth ?? []}
          title="Kurslar holati ko'rsatkichi"
        />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Yangilanish holati</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Oxirgi sinxronizatsiya: {data?.lastUpdated}
        </CardContent>
      </Card>
    </div>
  );
}
