"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { AlertCircle, CheckCircle2, Loader2, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { teacherService } from "@/lib/api/services";
import {
  aiCourseBuilderSchema,
  type AiCourseBuilderValues,
} from "@/lib/validators/forms";
import type { AiCourseDraftTopic } from "@/types";

type ModalStep = "form" | "planning" | "review" | "creating" | "done";

function uniqueMessages(items: string[]) {
  return Array.from(new Set(items.filter(Boolean)));
}



function ProgressPane({
  title,
  description,
  progress,
  statusLabel,
}: {
  title: string;
  description: string;
  progress?: number | null;
  statusLabel?: string;
}) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center gap-5 px-6 py-10 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-semibold">{title}</h3>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      <div className="w-full max-w-2xl space-y-3">
        {progress === null || progress === undefined ? (
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-2/5 animate-pulse rounded-full bg-primary" />
          </div>
        ) : (
          <Progress value={progress} />
        )}
        {statusLabel ? <p className="text-sm text-muted-foreground">{statusLabel}</p> : null}
      </div>
    </div>
  );
}

export function AiCourseCreationModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState<ModalStep>("form");
  const [progress, setProgress] = useState<number | null>(null);
  const [progressTitle, setProgressTitle] = useState("");
  const [progressDescription, setProgressDescription] = useState("");
  const [progressStatusLabel, setProgressStatusLabel] = useState("");
  const [draftTopics, setDraftTopics] = useState<AiCourseDraftTopic[]>([]);
  const [createdCourseId, setCreatedCourseId] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [reviewError, setReviewError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const busy = useRef(false);
  const saveRequest = useRef<{ key: string; id: string } | null>(null);

  const form = useForm<AiCourseBuilderValues>({
    resolver: zodResolver(aiCourseBuilderSchema),
    defaultValues: {
      courseTitle: "",
      subject: "",
      lessonCount: 5,
      topics: "",
      difficultyLevel: "O'rta",
      includeTest: true,
      questionCount: 5,
    },
  });

  useEffect(() => {
    if (!open) {
      setStep("form");
      setProgress(null);
      setProgressTitle("");
      setProgressDescription("");
      setProgressStatusLabel("");
      setDraftTopics([]);
      setCreatedCourseId("");
      setWarnings([]);
      setReviewError("");
      setIsCreating(false);
      saveRequest.current = null;
      form.reset({
        courseTitle: "",
        subject: "",
        lessonCount: 5,
        topics: "",
        difficultyLevel: "O'rta",
        includeTest: true,
        questionCount: 5,
      });
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [form, open]);

  const planMutation = useMutation({
    retry: false,
    mutationFn: (values: AiCourseBuilderValues) => teacherService.generateAiCoursePlan(values),
    onSuccess: (plan) => {
      setDraftTopics(
        plan.topics.map((topic) => ({
          ...topic,
          warnings: topic.warnings ?? [],
          generationState: topic.generationState ?? "idle",
          test: topic.test ?? null,
        })),
      );
      setStep("review");
      setProgress(null);
    },
    onError: (error) => {
      setStep("form");
      setProgress(null);
      toast.error(
        error instanceof Error ? error.message : "AI reja tayyorlanmadi",
      );
    },
  });

  const selectedTopics = useMemo(
    () => draftTopics.filter((topic) => topic.selected),
    [draftTopics],
  );

  const generatedSelectedCount = useMemo(
    () => selectedTopics.filter((topic) => topic.generationState === "done").length,
    [selectedTopics],
  );

  function updateTopic(
    topicId: string,
    updater: (topic: AiCourseDraftTopic) => AiCourseDraftTopic,
  ) {
    setDraftTopics((current) =>
      current.map((item) => (item.id === topicId ? updater(item) : item)),
    );
  }

  function updateTestQuestion(
    topicId: string,
    index: number,
    update: (question: NonNullable<AiCourseDraftTopic["test"]>["questions"][number]) =>
      NonNullable<AiCourseDraftTopic["test"]>["questions"][number],
  ) {
    updateTopic(topicId, (item) => item.test ? {
      ...item,
      test: { ...item.test, questions: item.test.questions.map((question, current) =>
        current === index ? update(question) : question) },
    } : item);
  }

  async function handlePlan(values: AiCourseBuilderValues) {
    if (busy.current) return;
    busy.current = true;
    setReviewError("");
    setWarnings([]);
    setProgressTitle("AI kurs rejasini tayyorlamoqda");
    setProgressDescription(
      "AI kurs tuzilmasi, mavzular va asosiy tushunchalarni tayyorlamoqda.",
    );
    setProgressStatusLabel("Mavzu rejasi tayyor bo'lgach ko'rib chiqish bosqichi ochiladi.");
    setProgress(null);
    setStep("planning");
    try {
      await planMutation.mutateAsync(values);
    } catch {
      // The mutation restores the form and displays the error.
    } finally {
      busy.current = false;
    }
  }

  async function handleCreate(save: boolean) {
    if (busy.current) return;
    const values = form.getValues();
    if (!selectedTopics.length) {
      toast.error("Kamida bitta mavzuni tanlang");
      return;
    }

    busy.current = true;
    setIsCreating(true);
    setWarnings([]);
    setReviewError("");
    setStep("creating");

    let workingTopics = draftTopics.map((topic) => ({ ...topic }));
    const totalSteps = save ? 1 : selectedTopics.length;
    let completedSteps = selectedTopics.filter((topic) => topic.generationState === "done").length;
    setProgress(save ? null : Math.round((completedSteps / totalSteps) * 100));

    try {
      for (const topic of save ? [] : selectedTopics) {
        const currentTopic = workingTopics.find((item) => item.id === topic.id);

        if (!currentTopic || currentTopic.generationState === "done") {
          continue;
        }

        setProgressTitle("AI tanlangan mavzularni tayyorlamoqda");
        setProgressDescription(
          `${currentTopic.title} uchun kontent, uy vazifasi va kerak bo'lsa test savollari yaratilmoqda.`,
        );
        setProgressStatusLabel(
          `Mavzu ${completedSteps + 1} / ${selectedTopics.length}`,
        );

        workingTopics = workingTopics.map((item) =>
          item.id === currentTopic.id
            ? {
                ...item,
                generationState: "generating",
                generationError: undefined,
              }
            : item,
        );
        setDraftTopics(workingTopics);

        try {
          const generatedTopic = await teacherService.generateAiCourseTopicContent(
            values,
            currentTopic,
          );

          completedSteps += 1;
          workingTopics = workingTopics.map((item) =>
            item.id === currentTopic.id
              ? {
                  ...generatedTopic,
                  id: item.id,
                  selected: item.selected,
                  generationState: "done",
                  generationError: undefined,
                }
              : item,
          );
          setDraftTopics(workingTopics);
          setProgress(Math.round((completedSteps / totalSteps) * 100));
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "AI mavzu yaratishda to'xtadi";

          workingTopics = workingTopics.map((item) =>
            item.id === currentTopic.id
              ? {
                  ...item,
                  generationState: "failed",
                  generationError: message,
                }
              : item,
          );
          setDraftTopics(workingTopics);
          setReviewError(
            `${currentTopic.title} bosqichida xatolik yuz berdi. Tayyorlangan mavzular saqlandi, shu joydan qayta davom ettirishingiz mumkin.`,
          );
          setStep("review");
          toast.error(message);
          return;
        }
      }

      if (!save) {
        setProgress(100);
        setStep("review");
        return;
      }

      setProgressTitle("Kurs tizimga saqlanmoqda");
      setProgressDescription(
        "Tayyorlangan mavzular real kurs, dars va test entity sifatida bazaga yozilmoqda.",
      );
      setProgressStatusLabel("So'nggi saqlash bosqichi");

      const chosen = workingTopics.filter((topic) => topic.selected);
      const key = JSON.stringify({ values, chosen });
      if (saveRequest.current?.key !== key) saveRequest.current = { key, id: crypto.randomUUID() };
      const saveResult = await teacherService.saveAiCourse(values, chosen, saveRequest.current.id);

      setCreatedCourseId(saveResult.courseId);
      setWarnings(
        uniqueMessages([
          ...saveResult.warnings,
          ...workingTopics.flatMap((topic) => topic.warnings ?? []),
        ]),
      );
      setProgress(100);
      setStep("done");
      queryClient.invalidateQueries({ queryKey: ["teacher-courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["teacher-topics-course"] });
      queryClient.invalidateQueries({ queryKey: ["teacher-tests"] });
      toast.success("AI dars to'plami yaratildi");
    } catch (error) {
      setStep("review");
      setReviewError(
        "AI mazmun tayyor bo'ldi, lekin saqlash bosqichida xatolik yuz berdi. Mavzular yo'qolmadi, qayta urinish mumkin.",
      );
      toast.error(
        error instanceof Error ? error.message : "AI dars yaratilmadi",
      );
    } finally {
      busy.current = false;
      setIsCreating(false);
    }
  }

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[2rem] border border-border/70 bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border/70 px-6 py-5">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold">AI bilan dars yaratish</h2>
            <p className="text-sm text-muted-foreground">
              Reja tuzing, mavzularni tanlang va AI natijasini real kurs sifatida saqlang.
            </p>
          </div>
          <Button
            className="rounded-full"
            disabled={planMutation.isPending || isCreating}
            onClick={() => onOpenChange(false)}
            size="icon"
            variant="ghost"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {step === "form" ? (
          <form
            className="space-y-6 overflow-y-auto px-6 py-6"
            onSubmit={form.handleSubmit(handlePlan)}
          >
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-2 lg:col-span-2">
                <Label htmlFor="courseTitle">Kurs nomi *</Label>
                <Input id="courseTitle" {...form.register("courseTitle")} />
                {form.formState.errors.courseTitle ? (
                  <p className="text-sm text-danger">
                    {form.formState.errors.courseTitle.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Fan nomi</Label>
                <Input id="subject" {...form.register("subject")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lessonCount">Darslar soni</Label>
                <Input
                  id="lessonCount"
                  max={20}
                  min={1}
                  type="number"
                  {...form.register("lessonCount", { valueAsNumber: true })}
                />
              </div>
              <div className="space-y-2 lg:col-span-2">
                <Label htmlFor="topics">Mavzular (ixtiyoriy)</Label>
                <Textarea
                  className="min-h-32"
                  id="topics"
                  placeholder="Har bir mavzuni yangi qatordan yozing"
                  {...form.register("topics")}
                />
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
                        <SelectItem value="Boshlang'ich">Boshlang'ich</SelectItem>
                        <SelectItem value="O'rta">O'rta</SelectItem>
                        <SelectItem value="Yuqori">Yuqori</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-3 rounded-2xl border border-border/70 bg-muted/30 p-4">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" {...form.register("includeTest")} />
                  Test ham yaratilsinmi?
                </label>
                {form.watch("includeTest") ? (
                  <div className="space-y-2">
                    <Label htmlFor="questionCount">Savollar soni</Label>
                    <Input
                      id="questionCount"
                      max={20}
                      min={1}
                      type="number"
                      {...form.register("questionCount", { valueAsNumber: true })}
                    />
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Test yaratilmasa, faqat kurs, mavzular va uy vazifalari saqlanadi.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-muted/60 p-4 text-sm leading-6 text-muted-foreground">
              O&apos;qituvchi mavzularni qo&apos;lda bersa AI shu ro&apos;yxatni boyitadi.
              Mavzular bo&apos;sh qoldirilsa, AI kurs uchun yangi takliflar tayyorlaydi.
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button onClick={() => onOpenChange(false)} type="button" variant="outline">
                Bekor qilish
              </Button>
              <Button disabled={planMutation.isPending} type="submit">
                <Sparkles className="h-4 w-4" />
                AI reja tayyorlasin
              </Button>
            </div>
          </form>
        ) : null}

        {step === "planning" ? (
          <ProgressPane
            description={progressDescription}
            progress={progress}
            statusLabel={progressStatusLabel}
            title={progressTitle}
          />
        ) : null}

        {step === "review" ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-6 py-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">
                  Mavzularni tanlang, tahrirlang yoki olib tashlang
                </p>
                <p className="text-sm font-medium">
                  Tanlangan: {selectedTopics.length} / {draftTopics.length}. Tayyor:{" "}
                  {generatedSelectedCount} / {selectedTopics.length}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() =>
                    setDraftTopics((current) =>
                      current.map((topic) => ({ ...topic, selected: true })),
                    )
                  }
                  variant="outline"
                >
                  Hammasini tanlash
                </Button>
                <Button
                  onClick={() =>
                    setDraftTopics((current) =>
                      current.map((topic) => ({ ...topic, selected: false })),
                    )
                  }
                  variant="outline"
                >
                  Hammasini bekor qilish
                </Button>
              </div>
            </div>

            {reviewError ? (
              <div className="border-b border-border/70 bg-danger/5 px-6 py-4">
                <div className="flex items-start gap-3 rounded-2xl border border-danger/20 bg-danger/10 p-4 text-sm text-danger">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-semibold">Yakuniy generatsiya to'xtadi</p>
                    <p>{reviewError}</p>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto px-6 py-5 lg:grid-cols-2">
              {draftTopics.map((topic) => (
                <div
                  className={`space-y-4 rounded-[1.6rem] border p-5 ${
                    topic.selected
                      ? "border-primary/40 bg-primary/5"
                      : "border-border/70 bg-card"
                  }`}
                  key={topic.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex items-center gap-2 text-sm font-semibold">
                      <input
                        checked={topic.selected}
                        onChange={(event) =>
                          updateTopic(topic.id, (item) => ({
                            ...item,
                            selected: event.target.checked,
                          }))
                        }
                        type="checkbox"
                      />
                      Dars mavzusi
                    </label>
                    <div className="flex items-center gap-2">
                      {topic.generationState === "done" ? (
                        <Badge variant="success">
                          <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                          Tayyor
                        </Badge>
                      ) : null}
                      {topic.generationState === "failed" ? (
                        <Badge variant="danger">
                          <AlertCircle className="mr-1 h-3.5 w-3.5" />
                          Xato
                        </Badge>
                      ) : null}
                      <Button
                        className="rounded-full"
                        onClick={() =>
                          setDraftTopics((current) =>
                            current.filter((item) => item.id !== topic.id),
                          )
                        }
                        size="icon"
                        type="button"
                        variant="ghost"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Sarlavha</Label>
                    <Input
                      onChange={(event) =>
                        updateTopic(topic.id, (item) => ({
                          ...item,
                          title: event.target.value,
                          selected: item.selected,
                        }))
                      }
                      value={topic.title}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Qisqacha tavsif</Label>
                    <Textarea
                      className="min-h-28"
                      onChange={(event) =>
                        updateTopic(topic.id, (item) => ({
                          ...item,
                          description: event.target.value,
                          selected: item.selected,
                        }))
                      }
                      value={topic.description}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Asosiy tushunchalar</Label>
                    <Input
                      onChange={(event) =>
                        updateTopic(topic.id, (item) => ({
                          ...item,
                          keyConcepts: event.target.value
                            .split(",")
                            .map((value) => value.trim())
                            .filter(Boolean),
                          selected: item.selected,
                        }))
                      }
                      value={topic.keyConcepts.join(", ")}
                    />
                    <div className="flex flex-wrap gap-2">
                      {topic.keyConcepts.map((concept) => (
                        <Badge key={`${topic.id}-${concept}`} variant="neutral">
                          {concept}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {topic.generationState === "done" ? (
                    <details className="space-y-3 rounded-lg border border-border p-3">
                      <summary className="cursor-pointer text-sm font-medium">Dars va testni ko‘rish va tahrirlash</summary>
                      <label className="block space-y-1 text-sm">
                        Dars mazmuni
                        <Textarea rows={8} value={topic.content ?? ""} onChange={(event) =>
                          updateTopic(topic.id, (item) => ({ ...item, content: event.target.value }))} />
                      </label>
                      <label className="block space-y-1 text-sm">
                        Uyga vazifa
                        <Textarea value={topic.homework ?? ""} onChange={(event) =>
                          updateTopic(topic.id, (item) => ({ ...item, homework: event.target.value }))} />
                      </label>
                      {topic.test ? (
                        <div className="space-y-3">
                          <label className="block space-y-1 text-sm">
                            Test sarlavhasi
                            <Input value={topic.test.title} onChange={(event) =>
                              updateTopic(topic.id, (item) => item.test
                                ? { ...item, test: { ...item.test, title: event.target.value } } : item)} />
                          </label>
                          {topic.test.questions.map((question, index) => (
                            <fieldset className="space-y-2 rounded-lg border border-border p-3" key={index}>
                              <legend className="px-1 text-sm font-medium">Savol {index + 1}</legend>
                              <Textarea aria-label={`Savol ${index + 1}`} value={question.prompt} onChange={(event) =>
                                updateTestQuestion(topic.id, index, (item) => ({ ...item, prompt: event.target.value }))} />
                              {question.options.map((option) => (
                                <Input key={option.key} aria-label={`${index + 1}-savol, ${option.key} varianti`} value={option.text}
                                  onChange={(event) => updateTestQuestion(topic.id, index, (item) => ({
                                    ...item, options: item.options.map((answer) => answer.key === option.key
                                      ? { ...answer, text: event.target.value } : answer),
                                  }))} />
                              ))}
                              <label className="block text-sm">
                                To‘g‘ri javob
                                <select className="ml-2 rounded border border-border bg-card p-1"
                                  value={question.correctOption} onChange={(event) => {
                                    const key = question.options.find((option) => option.key === event.target.value)?.key;
                                    if (key) updateTestQuestion(topic.id, index, (item) => ({ ...item, correctOption: key }));
                                  }}>
                                  {question.options.map((option) => <option key={option.key}>{option.key}</option>)}
                                </select>
                              </label>
                              <Textarea aria-label={`${index + 1}-savol izohi`} value={question.explanation ?? ""}
                                onChange={(event) => updateTestQuestion(topic.id, index, (item) => ({ ...item, explanation: event.target.value }))} />
                            </fieldset>
                          ))}
                        </div>
                      ) : null}
                    </details>
                  ) : null}

                  {topic.warnings?.length ? (
                    <div className="rounded-lg border border-sky-400/35 bg-sky-50 p-3 text-sm text-slate-700 dark:border-sky-400/30 dark:bg-sky-950/30 dark:text-sky-100">
                      {topic.warnings.map((warning) => (
                        <p key={`${topic.id}-${warning}`}>{warning}</p>
                      ))}
                    </div>
                  ) : null}

                  {topic.generationError ? (
                    <div className="rounded-2xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger">
                      {topic.generationError}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-6 py-4">
              <Button onClick={() => setStep("form")} type="button" variant="outline">
                Orqaga
              </Button>
              <Button
                disabled={!selectedTopics.length || isCreating}
                onClick={() => void handleCreate(generatedSelectedCount === selectedTopics.length)}
                type="button"
              >
                {generatedSelectedCount === selectedTopics.length
                  ? "Kursni saqlash"
                  : reviewError ? "Qayta urinish" : "Dars mazmunini yaratish"}
              </Button>
            </div>
          </div>
        ) : null}

        {step === "creating" ? (
          <ProgressPane
            description={progressDescription}
            progress={progress}
            statusLabel={progressStatusLabel}
            title={progressTitle}
          />
        ) : null}

        {step === "done" ? (
          <div className="space-y-5 overflow-y-auto px-6 py-6">
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-5">
              <h3 className="text-xl font-semibold">AI kurs muvaffaqiyatli yaratildi</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Kurs, mavzular va kerak bo&apos;lsa testlar real tizim entity sifatida saqlandi.
              </p>
            </div>

            {warnings.length ? (
              <div className="space-y-2 rounded-lg border border-sky-400/35 bg-sky-50 p-5 dark:border-sky-400/30 dark:bg-sky-950/30">
                <p className="font-semibold">Eslatmalar</p>
                {warnings.map((warning) => (
                  <p className="text-sm text-muted-foreground" key={warning}>
                    {warning}
                  </p>
                ))}
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <Link href={`/teacher/courses/${createdCourseId}`}>Yaratilgan kursni ochish</Link>
              </Button>
              <Button onClick={() => onOpenChange(false)} variant="outline">
                Yopish
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
