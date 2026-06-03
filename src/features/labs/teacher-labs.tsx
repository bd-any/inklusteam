"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ClipboardCheck, Eye, FlaskConical, ListChecks } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { labsService } from "@/lib/api/services";

export function TeacherLabs() {
  const labsQuery = useQuery({
    queryKey: ["teacher-labs"],
    queryFn: () => labsService.getLabs(),
  });

  if (labsQuery.isLoading) {
    return <LoadingGrid count={4} />;
  }

  const labs = labsQuery.data ?? [];

  if (!labs.length) {
    return (
      <EmptyState
        title="Laboratoriyalar topilmadi"
        description="Seed yoki admin boshqaruvi orqali laboratoriyalar qo‘shilganda ular shu yerda ko‘rinadi."
      />
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Virtual lablar"
        title="Fizika laboratoriyalari"
        description="O‘quvchi ko‘radigan nazariya, simulyatsiya, natija jadvali va bog‘langan testlarni ko‘rib chiqing."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {labs.map((lab, index) => (
          <Card key={lab.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2">
                  <Badge variant="neutral">Lab {index + 1}</Badge>
                  <CardTitle className="text-lg">{lab.title}</CardTitle>
                </div>
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <FlaskConical className="h-5 w-5" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
                {lab.shortDescription}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant={lab.isPublished ? "success" : "warning"}>
                  {lab.isPublished ? "Nashr qilingan" : "Qoralama"}
                </Badge>
                <Badge variant={lab.linkedTestId ? "primary" : "neutral"}>
                  {lab.linkedTestId ? "Test ulangan" : "Test ulanmagan"}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline">
                  <Link href={`/teacher/labs/${lab.slug}`}>
                    <Eye className="mr-2 h-4 w-4" />
                    Ko‘rish
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={`/teacher/labs/${lab.slug}/submissions`}>
                    <ListChecks className="mr-2 h-4 w-4" />
                    Natijalar
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={`/teacher/labs/${lab.slug}/tests`}>
                    <ClipboardCheck className="mr-2 h-4 w-4" />
                    Testlar
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
