"use client";

import { useQuery } from "@tanstack/react-query";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { teacherService } from "@/lib/api/services";

export function SubmissionsReview() {
  const { data } = useQuery({
    queryKey: ["teacher-submissions"],
    queryFn: () => teacherService.getSubmissions(),
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Submission review"
        description="Talabalar topshiriqlari va current review holati."
      />
      <div className="space-y-3">
        {(data ?? []).map((submission) => (
          <Card key={submission.id}>
            <CardContent className="space-y-3 p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h3 className="font-semibold">{submission.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {submission.courseTitle}
                  </p>
                </div>
                <Badge variant={submission.score ? "success" : "warning"}>
                  {submission.score ? `${submission.score}/100` : "Tekshiruv kutilmoqda"}
                </Badge>
              </div>
              <div className="rounded-2xl bg-muted/70 p-4 text-sm text-muted-foreground">
                {submission.submissionText}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
