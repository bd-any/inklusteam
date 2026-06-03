"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { labsService } from "@/lib/api/services";
import { formatDate } from "@/lib/utils";
import type { LabSubmission } from "@/types";

type ReviewDraft = {
  score?: number;
  teacherComment?: string;
  status?: "reviewed" | "needs_revision";
};

function SubmissionTable({ submission }: { submission: LabSubmission }) {
  const rows = Array.isArray(submission.resultTable)
    ? (submission.resultTable as Array<Record<string, unknown>>)
    : [];
  const columns = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));

  if (!rows.length || !columns.length) {
    return <p className="text-sm text-muted-foreground">Natija jadvali saqlanmagan.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-muted/70">
          <tr>
            {columns.map((column) => (
              <th className="px-3 py-2 text-left font-medium" key={column}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr className="border-t" key={rowIndex}>
              {columns.map((column) => (
                <td className="px-3 py-2" key={column}>
                  {String(row[column] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TeacherLabSubmissions({ slug }: { slug: string }) {
  const queryClient = useQueryClient();
  const [drafts, setDrafts] = useState<Record<string, ReviewDraft>>({});

  const labQuery = useQuery({
    queryKey: ["teacher-lab", slug],
    queryFn: () => labsService.getLab(slug),
  });

  const submissionsQuery = useQuery({
    queryKey: ["teacher-lab-submissions", slug],
    queryFn: () => labsService.listLabSubmissions(slug),
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, draft }: { id: string; draft: ReviewDraft }) =>
      labsService.reviewSubmission(id, {
        score: draft.score,
        teacherComment: draft.teacherComment,
        status: draft.status ?? "reviewed",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-lab-submissions", slug] });
      toast.success("Natija tekshirildi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Tekshirishda xatolik yuz berdi");
    },
  });

  if (labQuery.isLoading || submissionsQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  const lab = labQuery.data;
  const submissions = submissionsQuery.data ?? [];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Talaba natijalari"
        title={lab?.title ?? "Laboratoriya topshiriqlari"}
        description="Hisoblangan natijalar, kiritilgan qiymatlar, xulosa va bahoni ko‘rib chiqing."
        action={
          <Button asChild variant="outline">
            <Link href={`/teacher/labs/${slug}`}>Laboratoriyani ko‘rish</Link>
          </Button>
        }
      />

      {submissions.length ? (
        <div className="space-y-4">
          {submissions.map((submission) => {
            const draft = drafts[submission.id] ?? {
              score: submission.score,
              teacherComment: submission.teacherComment ?? "",
              status: submission.status === "needs_revision" ? "needs_revision" : "reviewed",
            };

            return (
              <Card key={submission.id}>
                <CardHeader>
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-2">
                      <CardTitle>Talaba {submission.studentId.slice(-6)}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {submission.submittedAt
                          ? `Yuborilgan: ${formatDate(submission.submittedAt)}`
                          : `Saqlangan: ${formatDate(submission.updatedAt ?? submission.createdAt ?? new Date().toISOString())}`}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant={submission.status === "reviewed" ? "success" : submission.status === "submitted" ? "warning" : "primary"}>
                        {submission.status}
                      </Badge>
                      {submission.score !== undefined ? <Badge variant="neutral">{submission.score} ball</Badge> : null}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <SubmissionTable submission={submission} />

                  <div className="grid gap-3 md:grid-cols-3">
                    {Object.entries(submission.calculatedValues ?? {}).map(([key, value]) => (
                      <div className="rounded-lg bg-muted/60 p-3" key={key}>
                        <p className="text-xs text-muted-foreground">{key}</p>
                        <p className="mt-1 text-base font-semibold">{String(value)}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg border p-3">
                    <p className="text-sm font-medium">Xulosa</p>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {submission.conclusion || "Xulosa kiritilmagan."}
                    </p>
                  </div>

                  <div className="grid gap-3 md:grid-cols-[160px_220px_1fr_auto] md:items-end">
                    <div className="space-y-2">
                      <Label>Ball</Label>
                      <Input
                        max={100}
                        min={0}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [submission.id]: { ...draft, score: Number(event.target.value) },
                          }))
                        }
                        type="number"
                        value={draft.score ?? ""}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Holat</Label>
                      <Select
                        onValueChange={(value) =>
                          setDrafts((current) => ({
                            ...current,
                            [submission.id]: { ...draft, status: value as ReviewDraft["status"] },
                          }))
                        }
                        value={draft.status ?? "reviewed"}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="reviewed">Tekshirilgan</SelectItem>
                          <SelectItem value="needs_revision">Qayta ishlash</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>O‘qituvchi izohi</Label>
                      <Textarea
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [submission.id]: { ...draft, teacherComment: event.target.value },
                          }))
                        }
                        value={draft.teacherComment ?? ""}
                      />
                    </div>
                    <Button
                      disabled={reviewMutation.isPending}
                      onClick={() => reviewMutation.mutate({ id: submission.id, draft })}
                    >
                      Saqlash
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          embedded
          title="Topshiriqlar yo‘q"
          description="Talabalar laboratoriyani yuborganda natijalar shu yerda ko‘rinadi."
        />
      )}
    </div>
  );
}
