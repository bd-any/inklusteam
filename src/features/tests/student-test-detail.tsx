"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { studentService } from "@/lib/api/services";
import { formatDate } from "@/lib/utils";
import type { CourseTest, StudentTestAttemptView, TestAttempt } from "@/types";

function formatRemainingTime(totalSeconds: number) {
  const safeSeconds = Math.max(totalSeconds, 0);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(
      seconds,
    ).padStart(2, "0")}`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function StudentTestDetail({ testId }: { testId: string }) {
  const queryClient = useQueryClient();
  const [activeSession, setActiveSession] = useState<{
    attempt: TestAttempt;
    test: CourseTest;
  } | null>(null);
  const [resultView, setResultView] = useState<StudentTestAttemptView | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const autoSubmitAttemptIdRef = useRef<string | null>(null);

  const testQuery = useQuery({
    queryKey: ["student-test", testId],
    queryFn: () => studentService.getTest(testId),
  });

  const latestCompletedAttemptId = testQuery.data?.studentState?.latestCompletedAttemptId;
  const latestAttemptQuery = useQuery({
    queryKey: ["student-test-latest-attempt", latestCompletedAttemptId],
    queryFn: () => studentService.getAttempt(latestCompletedAttemptId ?? ""),
    enabled: Boolean(latestCompletedAttemptId) && !testQuery.data?.studentState?.hasActiveAttempt,
  });

  useEffect(() => {
    const testData = testQuery.data;
    const activeAttempt = testData?.studentState?.activeAttempt;

    if (!testData || !activeAttempt) {
      return;
    }

    setActiveSession((current) => {
      if (
        current?.attempt.id === activeAttempt.id &&
        current.test.id === testData.id
      ) {
        return current;
      }

      return {
        attempt: activeAttempt,
        test: testData,
      };
    });
    setResultView(null);
  }, [testQuery.data]);

  useEffect(() => {
    if (!activeSession && latestAttemptQuery.data && !resultView) {
      setResultView(latestAttemptQuery.data);
    }
  }, [activeSession, latestAttemptQuery.data, resultView]);

  const startMutation = useMutation({
    mutationFn: () => studentService.startTest(testId),
    onSuccess: (payload) => {
      setActiveSession(payload);
      setResultView(null);
      queryClient.invalidateQueries({ queryKey: ["student-test", testId] });
      queryClient.invalidateQueries({ queryKey: ["student-tests"] });
      toast.success("Test boshlandi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Testni boshlab bo'lmadi");
    },
  });

  const finishMutation = useMutation({
    mutationFn: (attemptId: string) => studentService.finishTest(attemptId),
    onSuccess: (payload) => {
      setActiveSession((current) =>
        current ? { ...current, attempt: payload.attempt } : current,
      );
      setResultView(payload);
      queryClient.invalidateQueries({ queryKey: ["student-tests"] });
      queryClient.invalidateQueries({ queryKey: ["student-test", testId] });
      queryClient.invalidateQueries({ queryKey: ["student-statistics"] });
      queryClient.invalidateQueries({ queryKey: ["student-tests-statistics"] });
      toast.success("Test yakunlandi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Testni yakunlab bo'lmadi");
    },
  });

  const answerMutation = useMutation({
    mutationFn: ({
      attemptId,
      questionId,
      selectedOption,
    }: {
      attemptId: string;
      questionId: string;
      selectedOption: string;
    }) => studentService.saveTestAnswer(attemptId, questionId, selectedOption),
    onSuccess: async (attempt) => {
      setActiveSession((current) => (current ? { ...current, attempt } : current));

      if (attempt.status !== "in_progress") {
        const payload = await studentService.getAttempt(attempt.id);
        setResultView(payload);
        queryClient.invalidateQueries({ queryKey: ["student-tests"] });
        queryClient.invalidateQueries({ queryKey: ["student-test", testId] });
        toast.info("Vaqt tugadi, saqlangan javoblar bilan test yakunlandi");
      }
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Javob saqlanmadi");
    },
  });

  const test = activeSession?.test ?? testQuery.data;
  const liveAttempt = activeSession?.attempt;

  useEffect(() => {
    if (!liveAttempt || liveAttempt.status !== "in_progress") {
      autoSubmitAttemptIdRef.current = null;
      setRemainingSeconds(null);
      return;
    }

    const currentAttempt: TestAttempt = liveAttempt;

    function syncCountdown() {
      const nextRemaining = Math.max(
        Math.ceil((new Date(currentAttempt.expiresAt).getTime() - Date.now()) / 1000),
        0,
      );

      setRemainingSeconds(nextRemaining);

      if (nextRemaining === 0 && autoSubmitAttemptIdRef.current !== currentAttempt.id) {
        autoSubmitAttemptIdRef.current = currentAttempt.id;
        finishMutation.mutate(currentAttempt.id);
      }
    }

    syncCountdown();
    const intervalId = window.setInterval(syncCountdown, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [finishMutation, liveAttempt]);

  if (testQuery.isLoading || latestAttemptQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  if (!test) {
    return (
      <EmptyState
        title="Test topilmadi"
        description="Tanlangan test mavjud emas yoki sizga biriktirilmagan."
      />
    );
  }

  const answersMap = new Map(
    (liveAttempt?.answers ?? []).map((item) => [item.questionId, item.selectedOption]),
  );
  const resultSummary = resultView?.summary;
  const wrongAnswersCount = Math.max(
    (resultSummary?.wrongAnswersCount ?? 0),
    ((resultSummary?.totalQuestions ?? 0) - (resultSummary?.correctAnswersCount ?? 0)),
  );
  const canRetake = resultSummary?.canRetake ?? test.studentState?.canRetake ?? false;
  const canStart = test.studentState?.canStart ?? true;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Talaba testi"
        title={test.title}
        description={test.description || "Testni boshlashdan oldin sozlamalarni ko'rib chiqing."}
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/student/tests">Barcha testlar</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/student/statistics">Statistika</Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Card className="xl:col-span-2">
          <CardContent className="space-y-2 p-5">
            <div className="flex flex-wrap items-center gap-2">
              {test.subject ? <Badge variant="neutral">{test.subject}</Badge> : null}
              {test.moduleTitle ? <Badge variant="neutral">{test.moduleTitle}</Badge> : null}
            </div>
            <p className="text-sm text-muted-foreground">Fan va joylashuv</p>
            <p className="text-base font-semibold">{test.courseTitle}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Savollar</p>
            <p className="mt-1 text-2xl font-semibold">{test.questionCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Davomiylik</p>
            <p className="mt-1 text-2xl font-semibold">{test.durationMinutes} daqiqa</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Urinishlar</p>
            <p className="mt-1 text-2xl font-semibold">
              {test.studentState?.attemptsUsed ?? 0}/{test.attemptsLimit}
            </p>
          </CardContent>
        </Card>
      </div>

      {liveAttempt?.status === "in_progress" ? (
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <CardTitle>Test davom etmoqda</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  Yakunlash vaqti: {formatDate(liveAttempt.expiresAt)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="warning">Jarayonda</Badge>
                <Badge variant={remainingSeconds !== null && remainingSeconds <= 60 ? "danger" : "primary"}>
                  {remainingSeconds !== null
                    ? `Qolgan vaqt: ${formatRemainingTime(remainingSeconds)}`
                    : "Vaqt yuklanmoqda"}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
              Taymer tugaganda test avtomatik yakunlanadi va saqlangan javoblar asosida natija
              hisoblanadi.
            </div>

            {test.questions.map((question) => (
              <div className="rounded-2xl border border-border/70 p-4" key={question.id}>
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold">
                      {question.order}. {question.prompt}
                    </p>
                    <Badge variant={answersMap.has(question.id) ? "success" : "neutral"}>
                      {answersMap.has(question.id) ? "Saqlangan" : "Tanlanmagan"}
                    </Badge>
                  </div>
                  <div className="grid gap-2 md:grid-cols-2">
                    {question.options.map((option) => {
                      const selected = answersMap.get(question.id) === option.key;
                      return (
                        <button
                          className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                            selected
                              ? "border-primary/40 bg-primary/5"
                              : "border-border/70 hover:bg-muted/60"
                          }`}
                          key={`${question.id}-${option.key}`}
                          onClick={() =>
                            answerMutation.mutate({
                              attemptId: liveAttempt.id,
                              questionId: question.id,
                              selectedOption: option.key,
                            })
                          }
                          type="button"
                        >
                          <span className="font-semibold">{option.key}.</span> {option.text}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}

            <div className="flex flex-wrap gap-2">
              <Button
                disabled={finishMutation.isPending}
                onClick={() => finishMutation.mutate(liveAttempt.id)}
              >
                {finishMutation.isPending ? "Yakunlanmoqda..." : "Testni yakunlash"}
              </Button>
              <Button asChild variant="outline">
                <Link href="/student/tests">Keyin davom ettirish</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : resultView ? (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <CardTitle>So'nggi natija</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {resultView.attempt.submittedAt
                      ? `Topshirilgan sana: ${formatDate(resultView.attempt.submittedAt)}`
                      : "Natija saqlandi"}
                  </p>
                </div>
                <Badge variant="success">{resultView.summary.percentage ?? resultView.summary.score ?? 0}%</Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-5">
              <div className="rounded-2xl bg-muted/70 p-4">
                <p className="text-sm text-muted-foreground">Foiz</p>
                <p className="mt-1 text-2xl font-semibold">
                  {resultView.summary.percentage ?? resultView.summary.score ?? 0}%
                </p>
              </div>
              <div className="rounded-2xl bg-muted/70 p-4">
                <p className="text-sm text-muted-foreground">To'g'ri</p>
                <p className="mt-1 text-2xl font-semibold">
                  {resultView.summary.correctAnswersCount ?? 0}
                </p>
              </div>
              <div className="rounded-2xl bg-muted/70 p-4">
                <p className="text-sm text-muted-foreground">Noto'g'ri</p>
                <p className="mt-1 text-2xl font-semibold">{wrongAnswersCount}</p>
              </div>
              <div className="rounded-2xl bg-muted/70 p-4">
                <p className="text-sm text-muted-foreground">Jami savol</p>
                <p className="mt-1 text-2xl font-semibold">
                  {resultView.summary.totalQuestions ?? 0}
                </p>
              </div>
              <div className="rounded-2xl bg-muted/70 p-4">
                <p className="text-sm text-muted-foreground">Davomiylik</p>
                <p className="mt-1 text-2xl font-semibold">
                  {resultView.summary.durationSeconds
                    ? `${Math.ceil(resultView.summary.durationSeconds / 60)} daqiqa`
                    : "—"}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <CardTitle>Urinish holati</CardTitle>
                <Badge variant={canRetake ? "primary" : "neutral"}>
                  {canRetake
                    ? `${resultView.summary.attemptsRemaining ?? 0} ta urinish qoldi`
                    : "Qayta topshirish yopiq"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {canRetake ? (
                <Button disabled={startMutation.isPending} onClick={() => startMutation.mutate()}>
                  {startMutation.isPending ? "Ochilmoqda..." : "Qayta boshlash"}
                </Button>
              ) : (
                <div className="rounded-2xl bg-muted/70 px-4 py-3 text-sm text-muted-foreground">
                  Urinish limiti tugagan yoki qayta topshirish ruxsat etilmagan.
                </div>
              )}
              <Button asChild variant="outline">
                <Link href="/student/tests">Boshqa testlarga qaytish</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Javoblar tahlili</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {resultView.details.length ? (
                resultView.details.map((item, index) => (
                  <div className="rounded-2xl border border-border/70 p-4" key={item.id}>
                    <div className="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-2">
                        <p className="font-semibold">
                          {index + 1}. {item.prompt}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Sizning javobingiz: {item.selectedOption ?? "Tanlanmagan"}
                        </p>
                        {resultView.summary.showCorrectAnswers ? (
                          <p className="text-sm text-muted-foreground">
                            To'g'ri javob: {item.correctOption ?? "—"}
                          </p>
                        ) : null}
                        {item.explanation ? (
                          <p className="text-sm text-muted-foreground">{item.explanation}</p>
                        ) : null}
                      </div>
                      <Badge variant={item.isCorrect ? "success" : "warning"}>
                        {item.isCorrect ? "To'g'ri" : "Tekshirib chiqing"}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  embedded
                  title="Javob tafsilotlari yopiq"
                  description="Ushbu test uchun faqat yakuniy ball ko'rsatiladi."
                />
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Testni boshlash</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl bg-muted/70 p-4 text-sm text-muted-foreground">
              Test boshlanganidan keyin vaqt ishlay boshlaydi. Agar faol urinish mavjud bo'lsa,
              shu urinish davom ettiriladi.
            </div>
            {!canStart ? (
              <div className="rounded-2xl border border-border/70 p-4 text-sm text-muted-foreground">
                Bu test uchun urinish limiti tugagan. Faqat saqlangan natijani ko'rish mumkin.
              </div>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button
                disabled={startMutation.isPending || !canStart}
                onClick={() => startMutation.mutate()}
              >
                {startMutation.isPending ? "Tayyorlanmoqda..." : "Boshlash"}
              </Button>
              <Button asChild variant="outline">
                <Link href="/student/ai">AI yordamchi</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
