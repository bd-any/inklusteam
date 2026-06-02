"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { AiTestCreationModal } from "@/features/tests/ai-test-creation-modal";
import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";
import { sharedService, teacherService } from "@/lib/api/services";
import { testBuilderSchema, type TestBuilderValues } from "@/lib/validators/forms";
import type { CourseTest } from "@/types";

function createDefaultQuestion() {
  return {
    prompt: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctOption: "A" as const,
    explanation: "",
  };
}

function createDefaultFormValues(): TestBuilderValues {
  return {
    courseId: "",
    moduleId: "",
    title: "",
    description: "",
    durationMinutes: 20,
    attemptsLimit: 1,
    showCorrectAnswers: true,
    shuffleQuestions: false,
    shuffleOptions: false,
    isPublished: true,
    questions: [createDefaultQuestion()],
  };
}

function mapTestToForm(test: CourseTest): TestBuilderValues {
  return {
    courseId: test.courseId,
    moduleId: test.moduleId ?? "",
    title: test.title,
    description: test.description,
    durationMinutes: test.durationMinutes,
    attemptsLimit: test.attemptsLimit,
    showCorrectAnswers: test.showCorrectAnswers,
    shuffleQuestions: test.shuffleQuestions,
    shuffleOptions: test.shuffleOptions,
    isPublished: test.isPublished,
    questions: test.questions.map((question) => ({
      prompt: question.prompt,
      optionA: question.options.find((item) => item.key === "A")?.text ?? "",
      optionB: question.options.find((item) => item.key === "B")?.text ?? "",
      optionC: question.options.find((item) => item.key === "C")?.text ?? "",
      optionD: question.options.find((item) => item.key === "D")?.text ?? "",
      correctOption: (question.correctOption as "A" | "B" | "C" | "D") ?? "A",
      explanation: question.explanation ?? "",
    })),
  };
}

export function TeacherTests() {
  const queryClient = useQueryClient();
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [isAiModalOpen, setAiModalOpen] = useState(false);

  const testsQuery = useQuery({
    queryKey: ["teacher-tests"],
    queryFn: () => teacherService.getTests(),
  });

  const coursesQuery = useQuery({
    queryKey: ["teacher-test-courses"],
    queryFn: () => teacherService.getCourses(),
  });

  const form = useForm<TestBuilderValues>({
    resolver: zodResolver(testBuilderSchema),
    defaultValues: createDefaultFormValues(),
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "questions",
  });

  const selectedCourseId = form.watch("courseId");
  const selectedCourseQuery = useQuery({
    queryKey: ["teacher-test-course-detail", selectedCourseId],
    queryFn: () => sharedService.getCourse(selectedCourseId),
    enabled: Boolean(selectedCourseId),
  });

  const moduleOptions = useMemo(
    () => selectedCourseQuery.data?.modules ?? [],
    [selectedCourseQuery.data?.modules],
  );

  useEffect(() => {
    const currentModuleId = form.getValues("moduleId");
    if (
      currentModuleId &&
      !moduleOptions.some((moduleItem) => moduleItem.id === currentModuleId)
    ) {
      form.setValue("moduleId", "");
    }
  }, [form, moduleOptions]);

  function resetBuilder() {
    setEditingTestId(null);
    const values = createDefaultFormValues();
    form.reset(values);
    replace(values.questions);
  }

  const createMutation = useMutation({
    mutationFn: (values: TestBuilderValues) => teacherService.createTest(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-tests"] });
      toast.success("Test yaratildi");
      resetBuilder();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Testni yaratib bo'lmadi");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (values: TestBuilderValues) =>
      teacherService.updateTest(editingTestId ?? "", values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-tests"] });
      toast.success("Test yangilandi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Testni yangilab bo'lmadi");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (testId: string) => teacherService.deleteTest(testId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-tests"] });
      toast.success("Test o'chirildi");
      if (editingTestId) {
        resetBuilder();
      }
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Testni o'chirib bo'lmadi");
    },
  });

  if (testsQuery.isLoading || coursesQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Testlar"
        description="Kurs va mavzu kesimida real testlar yarating, tahrirlang va nashr qiling."
        action={
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setAiModalOpen(true)} variant="outline">
              AI bilan yaratish
            </Button>
            {editingTestId ? (
              <Button onClick={resetBuilder} variant="outline">
                Yangi test
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle>{editingTestId ? "Testni tahrirlash" : "Yangi test yaratish"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-5"
              onSubmit={form.handleSubmit((values) => {
                if (editingTestId) {
                  updateMutation.mutate(values);
                  return;
                }
                createMutation.mutate(values);
              })}
            >
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="courseId">Kurs</Label>
                  <Controller
                    control={form.control}
                    name="courseId"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger id="courseId">
                          <SelectValue placeholder="Kursni tanlang" />
                        </SelectTrigger>
                        <SelectContent>
                          {(coursesQuery.data ?? []).map((course) => (
                            <SelectItem key={course.id} value={course.id}>
                              {course.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="moduleId">Mavzu</Label>
                  <Controller
                    control={form.control}
                    name="moduleId"
                    render={({ field }) => (
                      <Select
                        onValueChange={(value) => field.onChange(value === "__all__" ? "" : value)}
                        value={field.value || "__all__"}
                      >
                        <SelectTrigger id="moduleId">
                          <SelectValue placeholder="Barcha mavzular uchun" />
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
                    )}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="title">Test nomi</Label>
                  <Input id="title" {...form.register("title")} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="description">Izoh</Label>
                  <Textarea className="min-h-28" id="description" {...form.register("description")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="durationMinutes">Davomiylik</Label>
                  <Input
                    id="durationMinutes"
                    min={1}
                    type="number"
                    {...form.register("durationMinutes", { valueAsNumber: true })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="attemptsLimit">Urinishlar soni</Label>
                  <Input
                    id="attemptsLimit"
                    min={1}
                    type="number"
                    {...form.register("attemptsLimit", { valueAsNumber: true })}
                  />
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <label className="flex items-center gap-3 rounded-2xl border border-border/70 p-4">
                  <input type="checkbox" {...form.register("showCorrectAnswers")} />
                  <span className="text-sm">To'g'ri javoblarni ko'rsatish</span>
                </label>
                <label className="flex items-center gap-3 rounded-2xl border border-border/70 p-4">
                  <input type="checkbox" {...form.register("shuffleQuestions")} />
                  <span className="text-sm">Savollarni aralashtirish</span>
                </label>
                <label className="flex items-center gap-3 rounded-2xl border border-border/70 p-4">
                  <input type="checkbox" {...form.register("shuffleOptions")} />
                  <span className="text-sm">Variantlarni aralashtirish</span>
                </label>
                <label className="flex items-center gap-3 rounded-2xl border border-border/70 p-4">
                  <input type="checkbox" {...form.register("isPublished")} />
                  <span className="text-sm">Darhol nashr qilish</span>
                </label>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">Savollar</p>
                    <p className="text-sm text-muted-foreground">
                      Har bir savol uchun A/B/C/D variant va to'g'ri javobni belgilang.
                    </p>
                  </div>
                  <Button onClick={() => append(createDefaultQuestion())} type="button" variant="outline">
                    Savol qo'shish
                  </Button>
                </div>

                {fields.map((field, index) => (
                  <div className="rounded-2xl border border-border/70 p-4" key={field.id}>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <p className="font-semibold">Savol {index + 1}</p>
                      {fields.length > 1 ? (
                        <Button onClick={() => remove(index)} size="sm" type="button" variant="outline">
                          O'chirish
                        </Button>
                      ) : null}
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor={`question-${index}`}>Savol matni</Label>
                        <Textarea id={`question-${index}`} {...form.register(`questions.${index}.prompt`)} />
                      </div>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label>A varianti</Label>
                          <Input {...form.register(`questions.${index}.optionA`)} />
                        </div>
                        <div className="space-y-2">
                          <Label>B varianti</Label>
                          <Input {...form.register(`questions.${index}.optionB`)} />
                        </div>
                        <div className="space-y-2">
                          <Label>C varianti</Label>
                          <Input {...form.register(`questions.${index}.optionC`)} />
                        </div>
                        <div className="space-y-2">
                          <Label>D varianti</Label>
                          <Input {...form.register(`questions.${index}.optionD`)} />
                        </div>
                      </div>
                      <div className="grid gap-4 md:grid-cols-[180px_1fr]">
                        <div className="space-y-2">
                          <Label>To'g'ri javob</Label>
                          <Controller
                            control={form.control}
                            name={`questions.${index}.correctOption`}
                            render={({ field }) => (
                              <Select onValueChange={field.onChange} value={field.value}>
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
                            )}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Izoh</Label>
                          <Textarea {...form.register(`questions.${index}.explanation`)} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button disabled={createMutation.isPending || updateMutation.isPending} type="submit">
                  {editingTestId
                    ? updateMutation.isPending
                      ? "Saqlanmoqda..."
                      : "Yangilash"
                    : createMutation.isPending
                      ? "Yaratilmoqda..."
                      : "Test yaratish"}
                </Button>
                <Button onClick={() => setAiModalOpen(true)} type="button" variant="outline">
                  AI draftini ochish
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mavjud testlar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {testsQuery.data?.length ? (
              testsQuery.data.map((test) => (
                <div className="rounded-2xl border border-border/70 p-4" key={test.id}>
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{test.title}</p>
                        <Badge variant={test.isPublished ? "success" : "warning"}>
                          {test.isPublished ? "Faol" : "Qoralama"}
                        </Badge>
                        {test.aiGenerated ? <Badge variant="warning">AI</Badge> : null}
                        {test.subject ? <Badge variant="neutral">{test.subject}</Badge> : null}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {test.description || "Izoh kiritilmagan."}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {test.courseTitle}
                        {test.moduleTitle ? ` • ${test.moduleTitle}` : ""}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {test.questionCount} savol, {test.durationMinutes} daqiqa
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() => {
                          const values = mapTestToForm(test);
                          setEditingTestId(test.id);
                          form.reset(values);
                          replace(values.questions);
                        }}
                        size="sm"
                        variant="outline"
                      >
                        Tahrirlash
                      </Button>
                      <Button
                        onClick={() => {
                          if (window.confirm("Testni o'chirishni tasdiqlaysizmi?")) {
                            deleteMutation.mutate(test.id);
                          }
                        }}
                        size="sm"
                        variant="danger"
                      >
                        O'chirish
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                embedded
                title="Testlar mavjud emas"
                description="Birinchi testni yaratish uchun chapdagi formadan foydalaning."
              />
            )}
          </CardContent>
        </Card>
      </div>
      <AiTestCreationModal
        courses={coursesQuery.data ?? []}
        onCreated={() => {
          queryClient.invalidateQueries({ queryKey: ["teacher-tests"] });
          resetBuilder();
        }}
        onOpenChange={setAiModalOpen}
        open={isAiModalOpen}
      />
    </div>
  );
}
