"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Brain, FileText, Grid3X3, ThermometerSun } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { diagnosticsService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";

export function DiagnosticsPage() {
  const { user } = useAuth();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const entryQuery = useQuery({
    queryKey: ["entry-diagnostic"],
    queryFn: () => diagnosticsService.getEntryTest(),
    enabled: user?.role === "student",
  });
  const submitMutation = useMutation({
    mutationFn: () =>
      diagnosticsService.submitEntryTest(
        Object.entries(answers).map(([questionId, selectedOption]) => ({
          questionId,
          selectedOption,
        })),
      ),
  });

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
        <section className="rounded-lg bg-[#0a1f44] p-6 text-white md:p-8">
          <Badge className="bg-white/10 text-white" variant="neutral">
            Diagnostika
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold md:text-5xl">
            Bilim profili va mavzular xaritasi
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-white/80 md:text-base">
            Kirish testi, mavzu bo'yicha sinov, zaif mavzular va PDF natijasi
            bitta sahifada jamlangan.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-4">
          {[
            { icon: Brain, title: "Kirish testi", text: "boshlang'ich daraja" },
            { icon: ThermometerSun, title: "Zaif mavzular", text: "qoida asosida" },
            { icon: Grid3X3, title: "Mavzular xaritasi", text: "bilim profili" },
            { icon: FileText, title: "PDF natija", text: "tayyorlanmoqda" },
          ].map((item) => (
            <Card key={item.title}>
              <CardHeader>
                <item.icon className="h-5 w-5 text-accent" />
                <CardTitle>{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{item.text}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        {user?.role !== "student" ? (
          <Card>
            <CardContent className="p-8">
              <EmptyState
                embedded
                title="Diagnostika uchun talaba akkaunti kerak"
                description="Kirish testini topshirish va shaxsiy mavzular xaritasini olish uchun tizimga talaba sifatida kiring."
              />
              <div className="mt-5 flex justify-center">
                <Button>
                  <Link href="/login">Kirish</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : entryQuery.isLoading ? (
          <LoadingGrid count={3} />
        ) : entryQuery.data ? (
          <section className="grid gap-4 lg:grid-cols-[1fr_24rem]">
            <Card>
              <CardHeader>
                <CardTitle>{entryQuery.data.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {entryQuery.data.questions.map((question) => (
                  <div className="rounded-lg border border-border p-4" key={question.id}>
                    <p className="text-sm font-semibold text-accent">{question.topic}</p>
                    <h2 className="mt-1 font-medium">{question.prompt}</h2>
                    <div className="mt-3 grid gap-2">
                      {question.options.map((option) => (
                        <label
                          className="flex cursor-pointer items-start gap-3 rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
                          key={option.key}
                        >
                          <input
                            checked={answers[question.id] === option.key}
                            name={question.id}
                            onChange={() =>
                              setAnswers((current) => ({
                                ...current,
                                [question.id]: option.key,
                              }))
                            }
                            type="radio"
                          />
                          <span>
                            <strong>{option.key}.</strong> {option.text}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                <Button
                  disabled={
                    submitMutation.isPending ||
                    Object.keys(answers).length < entryQuery.data.questions.length
                  }
                  onClick={() => submitMutation.mutate()}
                >
                  {submitMutation.isPending ? "Baholanmoqda..." : "Natijani ko'rish"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Natija</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {submitMutation.data ? (
                  <>
                    <div>
                      <div className="flex justify-between text-sm">
                        <span>Umumiy ball</span>
                        <strong>{submitMutation.data.score}%</strong>
                      </div>
                      <Progress className="mt-2" value={submitMutation.data.score} />
                    </div>
                    <div className="space-y-2">
                      {submitMutation.data.knowledgeProfile.map((item) => (
                        <div className="rounded-md bg-muted p-3" key={item.topic}>
                          <div className="flex justify-between text-sm">
                            <span>{item.topic}</span>
                            <span>{item.score}%</span>
                          </div>
                          <Progress className="mt-2" value={item.score} />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      {submitMutation.data.recommendations.map((item) => (
                        <p className="rounded-md border border-border p-3 text-sm" key={item.topic}>
                          {item.message}
                        </p>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-sm leading-6 text-muted-foreground">
                    Test yakunlangach zaif mavzular, mavzular xaritasi va PDF holati shu yerda ko'rinadi.
                  </p>
                )}
              </CardContent>
            </Card>
          </section>
        ) : null}
      </main>
    </PublicShell>
  );
}
