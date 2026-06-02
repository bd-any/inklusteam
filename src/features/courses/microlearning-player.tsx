"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { sharedService } from "@/lib/api/services";
import { LoadingGrid } from "@/components/shared/loading-grid";

export function MicrolearningPlayer({ microId }: { microId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["micro", microId],
    queryFn: () => sharedService.getMicroLesson(microId),
  });
  const [stepIndex, setStepIndex] = useState(0);

  if (isLoading) {
    return <LoadingGrid count={1} />;
  }

  if (!data) {
    return (
      <EmptyState
        title="Micro-dars topilmadi"
        description="Tanlangan mikroo'quv bloki mavjud emas."
      />
    );
  }

  const step = data.steps[stepIndex];
  const progress = ((stepIndex + 1) / data.steps.length) * 100;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Mikroo'quv"
        title={data.title}
        description={data.summary}
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden">
          <CardContent className="space-y-6 p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span>{step.title}</span>
                <span className="font-semibold">
                  {stepIndex + 1} / {data.steps.length}
                </span>
              </div>
              <Progress value={progress} />
            </div>
            <div className="space-y-4 rounded-[1.5rem] bg-muted/70 p-6">
              <p className="text-xl font-semibold leading-tight">{step.title}</p>
              <p className="text-sm leading-7 text-muted-foreground">{step.content}</p>
              {step.prompt ? (
                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                  <div className="mb-2 flex items-center gap-2 text-primary">
                    <Sparkles className="h-4 w-4" />
                    AI ko'rsatmasi
                  </div>
                  <p className="text-sm">{step.prompt}</p>
                </div>
              ) : null}
            </div>
            <div className="flex items-center justify-between gap-3">
              <Button
                disabled={stepIndex === 0}
                variant="outline"
                onClick={() => setStepIndex((current) => current - 1)}
              >
                <ArrowLeft className="h-4 w-4" />
                Oldingi
              </Button>
              <Button
                disabled={stepIndex === data.steps.length - 1}
                onClick={() => setStepIndex((current) => current + 1)}
              >
                Keyingi
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4 p-5">
            <p className="text-lg font-semibold">Qadamlar xaritasi</p>
            {data.steps.map((item, index) => (
              <button
                className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
                  index === stepIndex
                    ? "border-primary bg-primary/5 text-foreground"
                    : "border-border bg-card hover:bg-muted"
                }`}
                key={item.id}
                onClick={() => setStepIndex(index)}
                type="button"
              >
                <div className="font-medium">{item.title}</div>
                <div className="mt-1 text-muted-foreground">Qadam {index + 1}</div>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
