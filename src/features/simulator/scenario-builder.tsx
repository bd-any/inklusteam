"use client";

import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { teacherService } from "@/lib/api/services";
import type { Scenario } from "@/types";

export function ScenarioBuilder() {
  const { data } = useQuery({
    queryKey: ["teacher-scenarios"],
    queryFn: () => teacherService.getScenarios(),
  });

  const scenario = data?.[0] as Scenario | undefined;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Ssenariy konstruktori"
        title="Tarmoqlanuvchi ssenariylar ro'yxati"
        description="Kontekst, qaror nuqtalari va izohlar oqimini ko'ring hamda tahrirga tayyorlang."
      />
      <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Ssenariy ma'lumotlari</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {scenario ? (
              <>
                <div className="rounded-2xl border border-border/70 p-4">
                  <p className="text-sm text-muted-foreground">Sarlavha</p>
                  <p className="mt-1 font-semibold">{scenario.title}</p>
                </div>
                <div className="rounded-2xl border border-border/70 p-4">
                  <p className="text-sm text-muted-foreground">Tavsif</p>
                  <p className="mt-1 text-sm text-muted-foreground">{scenario.description}</p>
                </div>
              </>
            ) : (
              <EmptyState
                embedded
                title="Hozircha ssenariy yo'q"
                description="Ssenariy ma'lumotlari paydo bo'lganda ular shu yerda ko'rinadi."
              />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Qaror oqimi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {scenario?.steps.length ? scenario.steps.map((step, index) => (
              <div className="rounded-2xl border border-border/70 p-4" key={step.id}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="font-semibold">
                    Qadam {index + 1}: {step.prompt}
                  </p>
                  <span className="text-sm text-muted-foreground">
                    {step.choices.length} ta tanlov
                  </span>
                </div>
                <p className="mb-3 text-sm text-muted-foreground">{step.context}</p>
                <div className="grid gap-2">
                  {step.choices.map((choice) => (
                    <div className="rounded-2xl bg-muted/70 p-3 text-sm" key={choice.id}>
                      <p className="font-medium">{choice.label}</p>
                      <p className="mt-1 text-muted-foreground">{choice.consequence}</p>
                    </div>
                  ))}
                </div>
              </div>
            )) : (
              <EmptyState
                embedded
                title="Hozircha qaror oqimi yo'q"
                description="Ssenariy qadamlari va tanlovlar mavjud bo'lganda shu yerda ko'rinadi."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
