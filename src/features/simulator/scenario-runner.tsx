"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { studentService } from "@/lib/api/services";
import type { Scenario } from "@/types";

type ScenarioChoice = Scenario["steps"][number]["choices"][number];
type ScenarioStep = Scenario["steps"][number];

export function ScenarioRunner({ scenarioId }: { scenarioId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["scenario", scenarioId],
    queryFn: () => studentService.getScenario(scenarioId),
  });
  const [stepIndex, setStepIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [history, setHistory] = useState<string[]>([]);

  const currentStep = useMemo(
    () => data?.steps[stepIndex] as ScenarioStep | undefined,
    [data, stepIndex],
  );

  if (isLoading) {
    return <LoadingGrid count={2} />;
  }

  if (!data || !currentStep) {
    return (
      <EmptyState
        title="Ssenariy topilmadi"
        description="Hozircha ushbu ssenariy uchun ko'rsatish ma'lumotlari mavjud emas."
      />
    );
  }

  const progress = ((stepIndex + 1) / data.steps.length) * 100;
  const isLastStep = stepIndex === data.steps.length - 1;

  function handleChoice(choice: ScenarioChoice) {
    setFeedback(choice.consequence);
    setHistory((current) => [...current, choice.label]);

    if (!isLastStep) {
      setTimeout(() => {
        setStepIndex((current) => current + 1);
        setFeedback("");
      }, 650);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Tarmoqlanuvchi simulyator"
        title={data.title}
        description={data.description}
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="h-48 bg-[radial-gradient(circle_at_top,_rgba(15,118,110,0.3),_transparent_45%),linear-gradient(135deg,#0f172a,#153348)]" />
            <CardContent className="space-y-5 p-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                  <span>{data.progressLabel}</span>
                  <span>{stepIndex + 1}/{data.steps.length}</span>
                </div>
                <Progress value={progress} />
              </div>
              <div className="rounded-2xl bg-muted/70 p-5">
                <p className="text-lg font-semibold">{currentStep.prompt}</p>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {currentStep.context}
                </p>
              </div>
              <div className="grid gap-3">
                {currentStep.choices.map((choice) => (
                  <button
                    className="rounded-2xl border border-border/70 bg-card px-4 py-4 text-left text-sm transition-colors hover:bg-muted"
                    key={choice.id}
                    onClick={() => handleChoice(choice)}
                    type="button"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium">{choice.label}</span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </button>
                ))}
              </div>
              {feedback ? (
                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm">
                  <p className="font-semibold text-primary">Izoh</p>
                  <p className="mt-2 text-foreground">{feedback}</p>
                </div>
              ) : null}
              {isLastStep && history.length >= data.steps.length ? (
                <div className="rounded-2xl border border-success/20 bg-success/5 p-4 text-sm">
                  <p className="font-semibold text-success">Yakuniy xulosa</p>
                  <p className="mt-2">{data.finalSummary}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Ssenariy konteksti</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl bg-muted/70 p-4 text-sm">
              {currentStep.feedback}
            </div>
            <div className="space-y-2">
              <p className="text-sm font-semibold">Tanlangan qarorlar</p>
              {history.length ? (
                history.map((item) => (
                  <div className="flex items-center gap-2 rounded-2xl border border-border/70 p-3 text-sm" key={item}>
                    <Badge variant="primary">Tanlov</Badge>
                    <span>{item}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  Hozircha qaror tanlanmadi.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
