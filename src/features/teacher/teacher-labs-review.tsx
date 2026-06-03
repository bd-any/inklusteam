"use client";

import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { labsService, portfolioService } from "@/lib/api/services";

export function TeacherLabsReview({ mode = "labs" }: { mode?: "labs" | "portfolio" }) {
  const query = useQuery({
    queryKey: [mode === "labs" ? "teacher-labs-review" : "teacher-portfolio-review"],
    queryFn: () => (mode === "labs" ? labsService.listSubmissions() : portfolioService.listAll()),
  });

  if (query.isLoading) {
    return <LoadingGrid />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={mode === "labs" ? "Lab topshiriqlar" : "Portfolio"}
        title={mode === "labs" ? "Talaba laboratoriya hisobotlari" : "Talaba portfolio ishlari"}
        description="Izoh, baholash va eksport jarayonlari."
      />
      <Card>
        <CardHeader>
          <CardTitle>{mode === "labs" ? "Laboratoriya materiallari" : "Portfel elementlari"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {query.data?.length ? (
            query.data.map((item) => (
              <div className="rounded-lg border border-border p-4" key={String(item._id ?? item.id)}>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-semibold">{String(item.title ?? "Ish")}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {String(item.notes ?? item.description ?? "Izoh kiritilmagan")}
                    </p>
                  </div>
                  <Badge variant="primary">{String(item.status ?? item.itemType ?? "submitted")}</Badge>
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              embedded
              title="Topshiriqlar yo'q"
              description="Talabalar ish topshirganda ro'yxat shu yerda ko'rinadi."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
