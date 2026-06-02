"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { studentService } from "@/lib/api/services";

export function StudentTests() {
  const testsQuery = useQuery({
    queryKey: ["student-tests"],
    queryFn: () => studentService.getTests(),
  });

  const statisticsQuery = useQuery({
    queryKey: ["student-tests-statistics"],
    queryFn: () => studentService.getStatistics(),
  });

  const latestResults = useMemo(
    () =>
      new Map(
        (statisticsQuery.data?.testResults ?? [])
          .filter((item) => item.testId)
          .map((item) => [item.testId ?? "", item]),
      ),
    [statisticsQuery.data?.testResults],
  );

  if (testsQuery.isLoading || statisticsQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  if (!testsQuery.data?.length) {
    return (
      <EmptyState
        title="Testlar topilmadi"
        description="O'qituvchi test biriktirganda ular shu yerda ko'rinadi."
      />
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Testlar"
        description="Biriktirilgan testlarni oching, davom ettiring yoki so'nggi natijalaringizni ko'ring."
        action={
          <Button asChild variant="outline">
            <Link href="/student/statistics">Natijalar statistikasi</Link>
          </Button>
        }
      />

      <div className="space-y-3">
        {testsQuery.data.map((test) => {
          const latestResult = latestResults.get(test.id);
          const attemptCount = test.studentState?.attemptsUsed ?? 0;
          const attemptsRemaining = test.studentState?.attemptsRemaining ?? test.attemptsLimit;
          const hasActiveAttempt = test.studentState?.hasActiveAttempt ?? false;
          const actionLabel = hasActiveAttempt
            ? "Davom ettirish"
            : latestResult
              ? test.studentState?.canRetake
                ? "Qayta topshirish"
                : "Natijani ko'rish"
              : "Boshlash";
          const statusLabel = hasActiveAttempt
            ? "Faol urinish mavjud"
            : latestResult
              ? `${attemptCount} ta urinish, oxirgisi ${latestResult.score}%`
              : attemptsRemaining === 0
                ? "Urinishlar tugagan"
                : "Hali ishlanmagan";

          return (
            <Card key={test.id}>
              <CardHeader>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>{test.title}</CardTitle>
                      <Badge variant={hasActiveAttempt ? "warning" : latestResult ? "success" : "primary"}>
                        {hasActiveAttempt
                          ? "Jarayonda"
                          : latestResult
                            ? `${latestResult.score}% natija`
                            : "Yangi test"}
                      </Badge>
                      {test.aiGenerated ? <Badge variant="warning">AI</Badge> : null}
                      {test.subject ? <Badge variant="neutral">{test.subject}</Badge> : null}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {test.description || "Test tavsifi kiritilmagan."}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {test.courseTitle}
                      {test.moduleTitle ? ` • ${test.moduleTitle}` : ""}
                    </p>
                  </div>
                  <Button asChild variant="outline">
                    <Link href={`/student/tests/${test.id}`}>{actionLabel}</Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-5">
                <div className="rounded-2xl bg-muted/70 p-4">
                  <p className="text-sm text-muted-foreground">Savollar</p>
                  <p className="mt-1 text-xl font-semibold">{test.questionCount}</p>
                </div>
                <div className="rounded-2xl bg-muted/70 p-4">
                  <p className="text-sm text-muted-foreground">Davomiylik</p>
                  <p className="mt-1 text-xl font-semibold">{test.durationMinutes} daqiqa</p>
                </div>
                <div className="rounded-2xl bg-muted/70 p-4">
                  <p className="text-sm text-muted-foreground">Urinishlar</p>
                  <p className="mt-1 text-xl font-semibold">
                    {attemptCount}/{test.attemptsLimit}
                  </p>
                </div>
                <div className="rounded-2xl bg-muted/70 p-4">
                  <p className="text-sm text-muted-foreground">Qolgan urinish</p>
                  <p className="mt-1 text-xl font-semibold">
                    {hasActiveAttempt ? "Faol" : attemptsRemaining}
                  </p>
                </div>
                <div className="rounded-2xl bg-muted/70 p-4">
                  <p className="text-sm text-muted-foreground">Natija ko'rsatish</p>
                  <p className="mt-1 text-xl font-semibold">
                    {test.showCorrectAnswers ? "Ha" : "Faqat ball"}
                  </p>
                </div>
                <div className="rounded-2xl bg-muted/70 p-4 md:col-span-2">
                  <p className="text-sm text-muted-foreground">Holat</p>
                  <p className="mt-1 text-base font-semibold">{statusLabel}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
