"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Loader2, Plus, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";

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
import { sharedService, teacherService } from "@/lib/api/services";
import type { Course, TestQuestionOption } from "@/types";

type ModalStep = "form" | "generating" | "review";

interface GeneratedQuestionDraft {
  id: string;
  prompt: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: "A" | "B" | "C" | "D";
  explanation: string;
}

interface AiTestFormState {
  courseId: string;
  moduleId: string;
  title: string;
  description: string;
  sourceText: string;
  difficultyLevel: string;
  questionCount: number;
  durationMinutes: number;
  attemptsLimit: number;
  showCorrectAnswers: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  isPublished: boolean;
}

const initialState: AiTestFormState = {
  courseId: "",
  moduleId: "",
  title: "",
  description: "",
  sourceText: "",
  difficultyLevel: "O'rta",
  questionCount: 5,
  durationMinutes: 20,
  attemptsLimit: 1,
  showCorrectAnswers: true,
  shuffleQuestions: false,
  shuffleOptions: false,
  isPublished: true,
};

function mapOptionText(
  options: TestQuestionOption[],
  key: "A" | "B" | "C" | "D",
) {
  return options.find((option) => option.key === key)?.text ?? "";
}

export function AiTestCreationModal({
  open,
  onOpenChange,
  courses,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courses: Course[];
  onCreated: () => void;
}) {
  const [step, setStep] = useState<ModalStep>("form");
  const [values, setValues] = useState<AiTestFormState>(initialState);
  const [draftQuestions, setDraftQuestions] = useState<GeneratedQuestionDraft[]>([]);

  useEffect(() => {
    if (!open) {
      setStep("form");
      setValues(initialState);
      setDraftQuestions([]);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const selectedCourseQuery = useQuery({
    queryKey: ["teacher-ai-test-course-detail", values.courseId],
    queryFn: () => sharedService.getCourse(values.courseId),
    enabled: Boolean(values.courseId),
  });

  const moduleOptions = useMemo(
    () => selectedCourseQuery.data?.modules ?? [],
    [selectedCourseQuery.data?.modules],
  );

  const generateMutation = useMutation({
    retry: false,
    mutationFn: () =>
      teacherService.generateAiTestDraft({
        courseId: values.courseId,
        moduleId: values.moduleId || undefined,
        title: values.title,
        description: values.description || undefined,
        sourceText: values.sourceText,
        difficultyLevel: values.difficultyLevel || undefined,
        questionCount: values.questionCount,
      }),
    onSuccess: (draft) => {
      setValues((current) => ({
        ...current,
        title: draft.title,
        description: draft.description ?? current.description,
      }));
      setDraftQuestions(
        draft.questions.map((question, index) => ({
          id: question.id || `ai-question-${index + 1}`,
          prompt: question.prompt,
          optionA: mapOptionText(question.options, "A"),
          optionB: mapOptionText(question.options, "B"),
          optionC: mapOptionText(question.options, "C"),
          optionD: mapOptionText(question.options, "D"),
          correctOption: question.correctOption,
          explanation: question.explanation ?? "",
        })),
      );
      setStep("review");
    },
    onError: (error) => {
      setStep("form");
      toast.error(error instanceof Error ? error.message : "AI test tayyorlanmadi");
    },
  });

  const createMutation = useMutation({
    retry: false,
    mutationFn: () =>
      teacherService.createTest(
        {
          courseId: values.courseId,
          moduleId: values.moduleId || "",
          title: values.title,
          description: values.description,
          durationMinutes: values.durationMinutes,
          attemptsLimit: values.attemptsLimit,
          showCorrectAnswers: values.showCorrectAnswers,
          shuffleQuestions: values.shuffleQuestions,
          shuffleOptions: values.shuffleOptions,
          isPublished: values.isPublished,
          questions: draftQuestions.map((question) => ({
            prompt: question.prompt,
            optionA: question.optionA,
            optionB: question.optionB,
            optionC: question.optionC,
            optionD: question.optionD,
            correctOption: question.correctOption,
            explanation: question.explanation,
          })),
        },
        { aiGenerated: true },
      ),
    onSuccess: () => {
      toast.success("AI test yaratildi");
      onCreated();
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "AI test saqlanmadi");
    },
  });

  function updateQuestion(
    questionId: string,
    field: keyof GeneratedQuestionDraft,
    nextValue: string,
  ) {
    setDraftQuestions((current) =>
      current.map((question) =>
        question.id === questionId ? { ...question, [field]: nextValue } : question,
      ),
    );
  }

  function validateBeforeGenerate() {
    if (!values.courseId) {
      toast.error("Kursni tanlang");
      return false;
    }
    if (!values.title.trim()) {
      toast.error("Test nomini kiriting");
      return false;
    }
    if (values.sourceText.trim().length < 20) {
      toast.error("AI uchun yetarli kontekst kiriting");
      return false;
    }
    return true;
  }

  function validateBeforeCreate() {
    if (!draftQuestions.length) {
      toast.error("Kamida bitta savol bo'lishi kerak");
      return false;
    }

    const invalidQuestion = draftQuestions.find(
      (question) =>
        !question.prompt.trim() ||
        !question.optionA.trim() ||
        !question.optionB.trim() ||
        !question.optionC.trim() ||
        !question.optionD.trim(),
    );

    if (invalidQuestion) {
      toast.error("Har savol va barcha variantlarni to'ldiring");
      return false;
    }

    return true;
  }

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[2rem] border border-border/70 bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border/70 px-6 py-5">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold">AI bilan test yaratish</h2>
            <p className="text-sm text-muted-foreground">
              Kontekst bering, AI savollar taklif qilsin, keyin review qilib haqiqiy test sifatida saqlang.
            </p>
          </div>
          <Button onClick={() => onOpenChange(false)} size="icon" variant="ghost">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {step === "generating" ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center gap-5 px-6 py-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Loader2 className="h-7 w-7 animate-spin" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-semibold">AI savollar tayyorlamoqda</h3>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                Savollar va variantlar bir necha soniya ichida review bosqichiga tayyor bo'ladi.
              </p>
            </div>
            <div className="w-full max-w-2xl space-y-3">
              <Progress value={72} />
              <p className="text-sm text-muted-foreground">Savollar tuzilmoqda...</p>
            </div>
          </div>
        ) : step === "review" ? (
          <div className="space-y-5 overflow-y-auto px-6 py-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="review-title">Test nomi</Label>
                <Input
                  id="review-title"
                  onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
                  value={values.title}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="review-description">Izoh</Label>
                <Textarea
                  id="review-description"
                  onChange={(event) =>
                    setValues((current) => ({ ...current, description: event.target.value }))
                  }
                  value={values.description}
                />
              </div>
            </div>

            <div className="space-y-4">
              {draftQuestions.map((question, index) => (
                <div className="rounded-[1.5rem] border border-border/70 p-4" key={question.id}>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="font-semibold">Savol {index + 1}</p>
                    <Button
                      onClick={() =>
                        setDraftQuestions((current) =>
                          current.filter((item) => item.id !== question.id),
                        )
                      }
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      <Trash2 className="h-4 w-4" />
                      O'chirish
                    </Button>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Savol matni</Label>
                      <Textarea
                        onChange={(event) => updateQuestion(question.id, "prompt", event.target.value)}
                        value={question.prompt}
                      />
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>A varianti</Label>
                        <Input
                          onChange={(event) => updateQuestion(question.id, "optionA", event.target.value)}
                          value={question.optionA}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>B varianti</Label>
                        <Input
                          onChange={(event) => updateQuestion(question.id, "optionB", event.target.value)}
                          value={question.optionB}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>C varianti</Label>
                        <Input
                          onChange={(event) => updateQuestion(question.id, "optionC", event.target.value)}
                          value={question.optionC}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>D varianti</Label>
                        <Input
                          onChange={(event) => updateQuestion(question.id, "optionD", event.target.value)}
                          value={question.optionD}
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 md:grid-cols-[220px_1fr]">
                      <div className="space-y-2">
                        <Label>To'g'ri javob</Label>
                        <Select
                          onValueChange={(value) =>
                            updateQuestion(
                              question.id,
                              "correctOption",
                              value as GeneratedQuestionDraft["correctOption"],
                            )
                          }
                          value={question.correctOption}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Tanlang" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="A">A</SelectItem>
                            <SelectItem value="B">B</SelectItem>
                            <SelectItem value="C">C</SelectItem>
                            <SelectItem value="D">D</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Izoh</Label>
                        <Textarea
                          onChange={(event) => updateQuestion(question.id, "explanation", event.target.value)}
                          value={question.explanation}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() =>
                  setDraftQuestions((current) => [
                    ...current,
                    {
                      id: `manual-${crypto.randomUUID()}`,
                      prompt: "",
                      optionA: "",
                      optionB: "",
                      optionC: "",
                      optionD: "",
                      correctOption: "A",
                      explanation: "",
                    },
                  ])
                }
                type="button"
                variant="outline"
              >
                <Plus className="h-4 w-4" />
                Savol qo'shish
              </Button>
              <Button onClick={() => setStep("form")} type="button" variant="outline">
                Orqaga
              </Button>
              <Button
                disabled={createMutation.isPending}
                onClick={() => {
                  if (!validateBeforeCreate()) {
                    return;
                  }
                  createMutation.mutate();
                }}
                type="button"
              >
                {createMutation.isPending ? "Saqlanmoqda..." : "Testni yaratish"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 overflow-y-auto px-6 py-6">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Kurs</Label>
                <Select
                  onValueChange={(value) => setValues((current) => ({ ...current, courseId: value, moduleId: "" }))}
                  value={values.courseId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Kursni tanlang" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Mavzu</Label>
                <Select
                  onValueChange={(value) =>
                    setValues((current) => ({
                      ...current,
                      moduleId: value === "__all__" ? "" : value,
                    }))
                  }
                  value={values.moduleId || "__all__"}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Butun kurs" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__all__">Butun kurs</SelectItem>
                    {moduleOptions.map((moduleItem) => (
                      <SelectItem key={moduleItem.id} value={moduleItem.id}>
                        {moduleItem.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="ai-test-title">Test nomi</Label>
                <Input
                  id="ai-test-title"
                  onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
                  value={values.title}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="ai-test-description">Izoh</Label>
                <Textarea
                  id="ai-test-description"
                  onChange={(event) =>
                    setValues((current) => ({ ...current, description: event.target.value }))
                  }
                  value={values.description}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="ai-test-context">AI uchun kontekst</Label>
                <Textarea
                  className="min-h-36"
                  id="ai-test-context"
                  onChange={(event) =>
                    setValues((current) => ({ ...current, sourceText: event.target.value }))
                  }
                  placeholder="Mavzu, asosiy tushunchalar, darsdan olinadigan natija va kerakli urg'ularni yozing."
                  value={values.sourceText}
                />
              </div>
              <div className="space-y-2">
                <Label>Murakkablik</Label>
                <Select
                  onValueChange={(value) =>
                    setValues((current) => ({ ...current, difficultyLevel: value }))
                  }
                  value={values.difficultyLevel}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Murakkablikni tanlang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Boshlang'ich">Boshlang'ich</SelectItem>
                    <SelectItem value="O'rta">O'rta</SelectItem>
                    <SelectItem value="Yuqori">Yuqori</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="questionCount">Savollar soni</Label>
                <Input
                  id="questionCount"
                  max={20}
                  min={1}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      questionCount: Number(event.target.value) || 1,
                    }))
                  }
                  type="number"
                  value={values.questionCount}
                />
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <label className="flex items-center gap-3 rounded-2xl border border-border/70 p-4">
                <input
                  checked={values.showCorrectAnswers}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      showCorrectAnswers: event.target.checked,
                    }))
                  }
                  type="checkbox"
                />
                <span className="text-sm">To'g'ri javoblarni ko'rsatish</span>
              </label>
              <label className="flex items-center gap-3 rounded-2xl border border-border/70 p-4">
                <input
                  checked={values.shuffleQuestions}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      shuffleQuestions: event.target.checked,
                    }))
                  }
                  type="checkbox"
                />
                <span className="text-sm">Savollarni aralashtirish</span>
              </label>
              <label className="flex items-center gap-3 rounded-2xl border border-border/70 p-4">
                <input
                  checked={values.shuffleOptions}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      shuffleOptions: event.target.checked,
                    }))
                  }
                  type="checkbox"
                />
                <span className="text-sm">Variantlarni aralashtirish</span>
              </label>
              <label className="flex items-center gap-3 rounded-2xl border border-border/70 p-4">
                <input
                  checked={values.isPublished}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      isPublished: event.target.checked,
                    }))
                  }
                  type="checkbox"
                />
                <span className="text-sm">Darhol nashr qilish</span>
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="durationMinutes">Davomiylik</Label>
                <Input
                  id="durationMinutes"
                  min={1}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      durationMinutes: Number(event.target.value) || 1,
                    }))
                  }
                  type="number"
                  value={values.durationMinutes}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="attemptsLimit">Urinishlar soni</Label>
                <Input
                  id="attemptsLimit"
                  min={1}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      attemptsLimit: Number(event.target.value) || 1,
                    }))
                  }
                  type="number"
                  value={values.attemptsLimit}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={() => onOpenChange(false)} type="button" variant="outline">
                Bekor qilish
              </Button>
              <Button
                disabled={generateMutation.isPending}
                onClick={() => {
                  if (generateMutation.isPending || !validateBeforeGenerate()) {
                    return;
                  }
                  setStep("generating");
                  generateMutation.mutate();
                }}
                type="button"
              >
                <Sparkles className="h-4 w-4" />
                AI bilan tayyorlash
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
