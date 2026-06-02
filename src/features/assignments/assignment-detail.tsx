"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { MaterialLibrary } from "@/features/materials/material-library";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { studentService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";
import {
  assignmentSubmissionSchema,
  type AssignmentSubmissionValues,
} from "@/lib/validators/forms";
import { formatDate } from "@/lib/utils";

export function AssignmentDetail({ assignmentId }: { assignmentId: string }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["student-assignment", user?.id, assignmentId],
    queryFn: () => studentService.getAssignment(assignmentId),
    enabled: Boolean(user?.id),
  });

  const form = useForm<AssignmentSubmissionValues>({
    resolver: zodResolver(assignmentSubmissionSchema),
    defaultValues: {
      textContent: data?.submissionText ?? "",
    },
    values: {
      textContent: data?.submissionText ?? "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: AssignmentSubmissionValues) =>
      studentService.submitAssignment(assignmentId, values),
    onSuccess: (assignment) => {
      queryClient.setQueryData(["student-assignment", user?.id, assignmentId], assignment);
      queryClient.invalidateQueries({ queryKey: ["student-assignments", user?.id] });
      toast.success("Topshiriq topshirildi");
    },
  });

  if (isLoading) {
    return <LoadingGrid count={2} />;
  }

  if (!data) {
    return (
      <EmptyState
        title="Topshiriq topilmadi"
        description="Tanlangan topshiriq mavjud emas."
      />
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={data.courseTitle}
        title={data.title}
        description={data.description}
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_0.95fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Baholash mezonlari va natija</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.rubric.map((item) => (
                <div className="rounded-2xl bg-muted/70 p-4 text-sm" key={item}>
                  {item}
                </div>
              ))}
              <p className="text-sm text-muted-foreground">
                Muddat: {formatDate(data.dueDate)} | Maksimal ball: {data.maxScore}
              </p>
            </CardContent>
          </Card>

          {data.attachments.length ? (
            <Card>
              <CardHeader>
                <CardTitle>Biriktirilgan materiallar</CardTitle>
              </CardHeader>
              <CardContent>
                <MaterialLibrary materials={data.attachments} showAttachment={false} />
              </CardContent>
            </Card>
          ) : null}
        </div>
        <Card>
          <CardHeader>
              <CardTitle>Yechimni yuborish</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
              <div className="space-y-2">
                <Label htmlFor="textContent">Javob yoki yechim</Label>
                <Textarea id="textContent" {...form.register("textContent")} />
                {form.formState.errors.textContent ? (
                  <p className="text-sm text-danger">
                    {form.formState.errors.textContent.message}
                  </p>
                ) : null}
              </div>
              <Button disabled={mutation.isPending} type="submit">
                Natijani yuborish
              </Button>
              {data.score ? (
                <div className="rounded-2xl bg-muted/70 p-4 text-sm text-muted-foreground">
                  Joriy natija: {data.score}/{data.maxScore}
                </div>
              ) : null}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
