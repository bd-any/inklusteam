"use client";

import { useQuery } from "@tanstack/react-query";
import { Accessibility, BookOpen, Bot, FileText, ShieldCheck } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { platformService } from "@/lib/api/services";

const staticBlocks = [
  {
    title: "Ko'rish ehtiyojlari",
    text: "Shrift o'lchami, yuqori kontrast, diagramma tavsifi va klaviatura navigatsiyasi.",
    icon: Accessibility,
  },
  {
    title: "Eshitish ehtiyojlari",
    text: "Subtitrlar, yozma yo'riqnomalar va audio o'rniga matnli refleksiya.",
    icon: FileText,
  },
  {
    title: "AI xavfsizligi",
    text: "AI yakuniy baho bermaydi; draft kontent o'qituvchi yoki ekspert tomonidan tasdiqlanadi.",
    icon: ShieldCheck,
  },
  {
    title: "Prompt shablonlar",
    text: "Mikro-quiz, UDL variant, rubrika, lab yo'riqnomasi va refleksiya savollari.",
    icon: Bot,
  },
];

export function KnowledgeBasePage() {
  const knowledgeQuery = useQuery({
    queryKey: ["platform-knowledge-base"],
    queryFn: () => platformService.getKnowledgeBase(),
  });

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
        <section className="rounded-lg bg-[#092034] p-6 text-white md:p-8">
          <Badge className="bg-white/10 text-white" variant="neutral">
            Bilimlar bazasi
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold md:text-5xl">
            Fizika materiallari va inkluziv metodika
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-white/78 md:text-base">
            Tasdiqlangan materiallar, moslashtirish qaydlari, rubrikalar, xavfsizlik eslatmalari
            va AI prompt shablonlari uchun markaziy bo'lim.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {staticBlocks.map((block) => (
            <Card key={block.title}>
              <CardHeader>
                <block.icon className="h-5 w-5 text-accent" />
                <CardTitle>{block.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-muted-foreground">{block.text}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {(knowledgeQuery.data ?? []).map((group) => (
            <Card key={group.category}>
              <CardHeader>
                <BookOpen className="h-5 w-5 text-accent" />
                <CardTitle>{group.category}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {group.items.map((item) => (
                  <div className="rounded-md border border-border bg-muted/40 p-3 text-sm" key={item}>
                    {item}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </section>
      </main>
    </PublicShell>
  );
}
