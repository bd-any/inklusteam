"use client";

import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { roleDashboardService } from "@/lib/api/services";

export default function AdminReportsPage() {
  const query = useQuery({
    queryKey: ["admin-reports"],
    queryFn: () => roleDashboardService.getReportsDashboard(),
  });

  if (query.isLoading) {
    return <LoadingGrid />;
  }

  const data = query.data ?? {};
  const reports = Array.isArray(data.reports) ? data.reports : [];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Admin"
        title="Hisobotlar"
        description="Kurslar, ro'yxatdan o'tishlar, testlar va kompetensiya xaritasi bo'yicha yig'ma ko'rsatkichlar."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Kurslar", value: data.coursesCount },
          { label: "Ro'yxatdan o'tishlar", value: data.enrollmentsCount },
          { label: "Yakunlangan testlar", value: data.completedAttemptsCount },
        ].map((item) => (
          <Card key={item.label}>
            <CardHeader>
              <CardTitle>{item.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{String(item.value ?? 0)}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Mavjud hisobot turlari</CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {reports.map((item) => (
                <div className="rounded-lg border border-border bg-muted/50 p-4 text-sm font-medium" key={String(item)}>
                  {String(item)}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState embedded title="Hisobotlar tayyorlanmoqda" description="Server hisobot turlarini qaytarganda shu yerda ko'rinadi." />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
