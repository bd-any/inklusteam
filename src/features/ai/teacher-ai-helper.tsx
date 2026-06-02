"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Copy, Save } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/shared/page-header";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { teacherService } from "@/lib/api/services";
import {
  teacherAiSchema,
  type TeacherAiValues,
} from "@/lib/validators/forms";
import { copyText } from "@/lib/utils";

const tabLabels: Record<TeacherAiValues["mode"], string> = {
  summary: "Xulosa",
  quiz: "Test",
  assignment: "Topshiriq",
  scenario: "Ssenariy",
};

export function TeacherAiHelper() {
  const [activeTab, setActiveTab] = useState<TeacherAiValues["mode"]>("summary");
  const [savedOutput, setSavedOutput] = useState("");

  const form = useForm({
    resolver: zodResolver(teacherAiSchema),
    defaultValues: {
      mode: "summary",
      title: "Mikroo'quv dizayni",
      sourceText:
        "Kontent qisqa bloklarda bo'lsin, amaliy misollar ishlatilsin va dars yakunida refleksiya savoli bo'lsin.",
      additionalInstructions: "Natija o'zbek tilida, aniq va strukturalangan bo'lsin.",
      difficultyLevel: "intermediate",
      questionCount: 5,
    },
  });

  const mutation = useMutation({
    mutationFn: (values: TeacherAiValues) => teacherService.generateAi(values),
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "AI yordamchi bilan ulanishda xatolik yuz berdi",
      );
    },
  });

  async function onSubmit(values: TeacherAiValues) {
    const nextValues = { ...values, mode: activeTab };
    form.setValue("mode", activeTab);
    await mutation.mutateAsync(nextValues);
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="AI yordamchi"
        title="O'qituvchi AI yordamchisi"
        description="Xulosa, test, topshiriq va ssenariy qoralamalarini tartibli shaklda yarating."
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle>Generatsiya paneli</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TeacherAiValues["mode"])}>
              <TabsList className="w-full flex-wrap gap-1">
                {Object.entries(tabLabels).map(([value, label]) => (
                  <TabsTrigger className="flex-1" key={value} value={value}>
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {Object.keys(tabLabels).map((tab) => (
                <TabsContent className="pt-5" key={tab} value={tab}>
                  <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
                    <input type="hidden" {...form.register("mode")} value={activeTab} />
                    <div className="space-y-2">
                      <Label htmlFor="title">Sarlavha</Label>
                      <Input id="title" {...form.register("title")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sourceText">Asosiy matn yoki kontekst</Label>
                      <Textarea id="sourceText" rows={8} {...form.register("sourceText")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="difficultyLevel">Murakkablik</Label>
                      <Controller
                        control={form.control}
                        name="difficultyLevel"
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger id="difficultyLevel">
                              <SelectValue placeholder="Murakkablikni tanlang" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Boshlang'ich</SelectItem>
                              <SelectItem value="intermediate">O'rta</SelectItem>
                              <SelectItem value="advanced">Yuqori</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="additionalInstructions">Qo'shimcha ko'rsatmalar</Label>
                      <Textarea id="additionalInstructions" {...form.register("additionalInstructions")} />
                    </div>
                    {activeTab === "quiz" ? (
                      <div className="space-y-2">
                        <Label htmlFor="questionCount">Savollar soni</Label>
                        <Input id="questionCount" type="number" min={1} max={20} {...form.register("questionCount")} />
                      </div>
                    ) : null}
                    <Button disabled={mutation.isPending} type="submit">
                      Generatsiya qilish
                    </Button>
                  </form>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Natijani ko'rish</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {mutation.data ? (
              <>
                <div className="space-y-2 rounded-2xl bg-muted/70 p-4">
                  <h3 className="text-lg font-semibold">{mutation.data.title}</h3>
                  <p className="text-sm text-muted-foreground">{mutation.data.body}</p>
                </div>
                <div className="space-y-2">
                  {mutation.data.bullets.length ? mutation.data.bullets.map((item) => (
                    <div className="rounded-2xl border border-border/70 p-4 text-sm" key={item}>
                      {item}
                    </div>
                  )) : (
                    <div className="rounded-2xl border border-border/70 p-4 text-sm whitespace-pre-wrap">
                      {mutation.data.rawOutput}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    onClick={async () => {
                      const content = [
                        mutation.data.title,
                        mutation.data.body,
                        mutation.data.rawOutput,
                      ].join("\n");
                      const copied = await copyText(content);
                      if (copied) {
                        toast.success("Natija nusxalandi");
                      } else {
                        toast.error("Nusxalash ushbu qurilmada qo'llab-quvvatlanmadi");
                      }
                    }}
                  >
                    <Copy className="h-4 w-4" />
                    Nusxalash
                  </Button>
                  <Button
                    onClick={() => {
                      setSavedOutput(mutation.data.title);
                      toast.success("Natija saqlandi");
                    }}
                    variant="outline"
                  >
                    <Save className="h-4 w-4" />
                    Saqlash
                  </Button>
                </div>
                {savedOutput ? (
                  <div className="text-sm text-muted-foreground">
                    Saqlangan qoralama: {savedOutput}
                  </div>
                ) : null}
              </>
            ) : (
              <div className="rounded-2xl bg-muted/70 p-5 text-sm text-muted-foreground">
                Formani to'ldiring va generatsiya tugmasini bosing. Natija shu yerda
                ko'rinadi.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
