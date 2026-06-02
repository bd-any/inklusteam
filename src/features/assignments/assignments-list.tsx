"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { studentService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";
import { formatDate } from "@/lib/utils";

const statusVariant = {
  pending: "warning",
  submitted: "primary",
  reviewed: "success",
  late: "danger",
  draft: "neutral",
  returned: "danger",
} as const;

export function AssignmentsList() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["student-assignments", user?.id],
    queryFn: () => studentService.getAssignments(),
    enabled: Boolean(user?.id),
  });

  if (isLoading) {
    return <LoadingGrid count={2} />;
  }

  if (!data?.length) {
    return (
      <EmptyState
        title="Topshiriqlar topilmadi"
        description="Hozircha topshiriqlar mavjud emas."
      />
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Testlar va topshiriqlar"
        description="Baholashlar, muddatlar va holatlar bir joyda."
      />
      <div className="space-y-3">
        {data.map((assignment) => (
          <Card key={assignment.id}>
            <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold">{assignment.title}</h3>
                  <Badge variant={statusVariant[assignment.status]}>
                    {assignment.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{assignment.courseTitle}</p>
                <p className="text-sm text-muted-foreground">
                  Muddat: {formatDate(assignment.dueDate)}
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href={`/student/tests/${assignment.id}`}>Batafsil</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
