"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { adminService } from "@/lib/api/services";

const aiTestSchema = z.object({
  prompt: z.string().min(10, "Kamida 10 belgilik prompt kiriting"),
});

type AiTestValues = z.infer<typeof aiTestSchema>;

export function AdminAiSettings() {
  const [result, setResult] = useState("");
  const settingsQuery = useQuery({
    queryKey: ["admin-ai-settings"],
    queryFn: () => adminService.getAiSettings(),
  });

  const form = useForm<AiTestValues>({
    resolver: zodResolver(aiTestSchema),
    defaultValues: {
      prompt: "O'qituvchiga yangi dars yaratishda qanday qisqa yo'riqnoma berish kerak?",
    },
  });

  const mutation = useMutation({
    retry: false,
    mutationFn: (values: AiTestValues) => adminService.testAiPrompt(values.prompt),
    onMutate: () => setResult(""),
    onSuccess: (output) => {
      setResult(output);
      toast.success("AI agent javobi olindi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "AI test bajarilmadi");
    },
  });

  if (settingsQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="AI sozlamalari"
        description="Joriy mahsulotdagi yagona AI agent integratsiyasini tekshiring va test qiling."
      />

      <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Joriy integratsiya</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-2xl bg-muted/70 p-4">
              <p className="font-semibold text-foreground">Asosiy agent</p>
              <p className="mt-1">
                {(settingsQuery.data?.activeProvider ?? settingsQuery.data?.provider) === "openai"
                  ? "OpenAI" : settingsQuery.data?.provider ?? "AI"} / {settingsQuery.data?.model ?? "—"}
              </p>
            </div>
            <div className="rounded-2xl bg-muted/70 p-4">
              <p className="font-semibold text-foreground">Ulanish manzili</p>
              <p className="mt-1">{settingsQuery.data?.baseUrl ?? "—"}</p>
            </div>
            <div className="rounded-2xl bg-muted/70 p-4">
              <p className="font-semibold text-foreground">Holat</p>
              <p className="mt-1">
                {settingsQuery.isError
                  ? "AI sozlamalarini yuklab bo‘lmadi."
                  : settingsQuery.data?.configured
                    ? "OpenAI kaliti sozlangan. Ulanishni sinovdan o‘tkazing."
                    : "OpenAI API kaliti sozlanmagan."}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI test</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit((values) => {
                if (!mutation.isPending) mutation.mutate(values);
              })}
            >
              <div className="space-y-2">
                <Label htmlFor="prompt">Test prompt</Label>
                <Textarea className="min-h-32" id="prompt" {...form.register("prompt")} />
              </div>
              <Button disabled={mutation.isPending} type="submit">
                {mutation.isPending ? "Sinov bajarilmoqda..." : "AI agentni tekshirish"}
              </Button>
            </form>

            {result ? (
              <div className="rounded-2xl border border-border/70 p-4 text-sm leading-6">
                {result}
              </div>
            ) : (
              <EmptyState
                embedded
                title="Hali test natijasi yo'q"
                description="Prompt yuborgandan so'ng natija shu yerda ko'rinadi."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
