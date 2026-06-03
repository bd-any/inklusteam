"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, FlaskConical, RotateCcw } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { labsService } from "@/lib/api/services";
import type { LabSubmissionStatus } from "@/types";

const statusMeta: Record<LabSubmissionStatus, { label: string; icon: typeof Clock; variant: "neutral" | "primary" | "success" | "warning" }> = {
  not_started: { label: "Boshlanmagan", icon: Clock, variant: "neutral" },
  in_progress: { label: "Jarayonda", icon: RotateCcw, variant: "primary" },
  submitted: { label: "Yuborilgan", icon: CheckCircle2, variant: "warning" },
  reviewed: { label: "Tekshirilgan", icon: CheckCircle2, variant: "success" },
  needs_revision: { label: "Qayta ishlash", icon: RotateCcw, variant: "warning" },
};

function statusProgress(status: LabSubmissionStatus) {
  switch (status) {
    case "reviewed":
      return 100;
    case "submitted":
      return 75;
    case "needs_revision":
      return 60;
    case "in_progress":
      return 35;
    default:
      return 0;
  }
}

export function StudentLabs() {
  const labsQuery = useQuery({
    queryKey: ["student-labs"],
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
        description="O‘qituvchi virtual laboratoriyalarni nashr qilganda ular shu yerda ko‘rinadi."
      />
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Virtual laboratoriya"
        title="Fizika laboratoriyalari"
        description="Parametrlarni o‘zgartiring, o‘lchashlarni jadvalga kiriting, hisob-kitobni saqlang va yakunda testga o‘ting."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {labs.map((lab, index) => {
          const meta = statusMeta[lab.studentStatus];
          const Icon = meta.icon;

          return (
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
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Icon className="h-4 w-4" />
                      {meta.label}
                    </span>
                    <span>{statusProgress(lab.studentStatus)}%</span>
                  </div>
                  <Progress value={statusProgress(lab.studentStatus)} />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild>
                    <Link href={`/student/labs/${lab.slug}`}>
                      {lab.studentStatus === "not_started" ? "Laboratoriyani boshlash" : "Davom ettirish"}
                    </Link>
                  </Button>
                  <Badge variant={meta.variant}>{meta.label}</Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
