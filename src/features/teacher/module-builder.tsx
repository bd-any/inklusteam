"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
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
import {
  lessonCreateSchema,
  moduleCreateSchema,
  type LessonCreateValues,
  type ModuleCreateValues,
} from "@/lib/validators/forms";

export function ModuleBuilder() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const preferredCourseId = searchParams.get("courseId") ?? "";
  const preferredModuleId = searchParams.get("moduleId") ?? "";
  const [selectedCourseId, setSelectedCourseId] = useState(preferredCourseId);
  const [selectedModuleId, setSelectedModuleId] = useState(preferredModuleId);

  const coursesQuery = useQuery({
    queryKey: ["builder-courses"],
    queryFn: () => teacherService.getCourses(),
  });

  const courseId = selectedCourseId || coursesQuery.data?.[0]?.id || "";

  const courseQuery = useQuery({
    queryKey: ["builder-course-detail", courseId],
    queryFn: () => sharedService.getCourse(courseId),
    enabled: Boolean(courseId),
  });

  const moduleForm = useForm<ModuleCreateValues>({
    resolver: zodResolver(moduleCreateSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  const lessonForm = useForm<LessonCreateValues>({
    resolver: zodResolver(lessonCreateSchema),
    defaultValues: {
      title: "",
      description: "",
      content: "",
      homework: "",
    },
  });

  useEffect(() => {
    if (!selectedCourseId && coursesQuery.data?.[0]?.id) {
      setSelectedCourseId(preferredCourseId || coursesQuery.data[0].id);
    }
  }, [coursesQuery.data, preferredCourseId, selectedCourseId]);

  useEffect(() => {
    const preferredExists = courseQuery.data?.modules.some((item) => item.id === preferredModuleId);
    const nextModuleId =
      (preferredExists ? preferredModuleId : "") || courseQuery.data?.modules[0]?.id || "";
    if (nextModuleId && !courseQuery.data?.modules.some((item) => item.id === selectedModuleId)) {
      setSelectedModuleId(nextModuleId);
    }
  }, [courseQuery.data, preferredModuleId, selectedModuleId]);

  const activeModuleId = selectedModuleId || preferredModuleId;
  const activeModule =
    courseQuery.data?.modules.find((moduleItem) => moduleItem.id === activeModuleId) ??
    courseQuery.data?.modules[0];

  const invalidateBuilder = () => {
    queryClient.invalidateQueries({ queryKey: ["builder-courses"] });
    queryClient.invalidateQueries({ queryKey: ["teacher-courses"] });
    queryClient.invalidateQueries({ queryKey: ["courses"] });
    queryClient.invalidateQueries({ queryKey: ["builder-course-detail", courseId] });
    queryClient.invalidateQueries({ queryKey: ["teacher-topics-course", courseId] });
  };

  const createModuleMutation = useMutation({
    mutationFn: (values: ModuleCreateValues) =>
      teacherService.createModule(courseId, values, (courseQuery.data?.modules.length ?? 0) + 1),
    onSuccess: () => {
      moduleForm.reset();
      invalidateBuilder();
      toast.success("Yangi mavzu yaratildi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Mavzu yaratilmadi");
    },
  });

  const createLessonMutation = useMutation({
    mutationFn: (values: LessonCreateValues) =>
      teacherService.createLesson(
        courseId,
        activeModule?.id ?? "",
        values,
        (activeModule?.lessons.length ?? 0) + 1,
      ),
    onSuccess: () => {
      lessonForm.reset({
        title: "",
        description: "",
        content: "",
        homework: "",
      });
      invalidateBuilder();
      toast.success("Yangi dars yaratildi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Dars yaratilmadi");
    },
  });

  const deleteModuleMutation = useMutation({
    mutationFn: (moduleId: string) => teacherService.deleteModule(moduleId),
    onSuccess: () => {
      invalidateBuilder();
      toast.success("Mavzu o'chirildi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Mavzuni o'chirib bo'lmadi");
    },
  });

  const deleteLessonMutation = useMutation({
    mutationFn: (lessonId: string) => teacherService.deleteLesson(lessonId),
    onSuccess: () => {
      invalidateBuilder();
      toast.success("Dars o'chirildi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Darsni o'chirib bo'lmadi");
    },
  });

  if (coursesQuery.isLoading || courseQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Mavzu va dars konstruktori"
        description="Qo'lda mavzu va dars yarating, keraksizlarini olib tashlang va keyin ularni mavzular sahifasida tahrirlang."
      />
      {!coursesQuery.data?.length ? (
        <EmptyState
          title="Kurslar topilmadi"
          description="Avval kurs yarating yoki AI bilan yangi kurs tuzing."
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
          <Card>
            <CardHeader>
              <CardTitle>Kurs tarkibi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Kurs</Label>
                <Select
                  onValueChange={(value) => {
                    setSelectedCourseId(value);
                    setSelectedModuleId("");
                  }}
                  value={courseId}
                >
                  <SelectTrigger>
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
              </div>

              <div className="space-y-2">
                <Label>Faol mavzu</Label>
                <Select
                  onValueChange={setSelectedModuleId}
                  value={activeModule?.id ?? ""}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Mavzuni tanlang" />
                  </SelectTrigger>
                  <SelectContent>
                    {(courseQuery.data?.modules ?? []).map((moduleItem) => (
                      <SelectItem key={moduleItem.id} value={moduleItem.id}>
                        {moduleItem.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {!courseQuery.data?.modules.length ? (
                <EmptyState
                  embedded
                  title="Mavzular hali yo'q"
                  description="O'ng tomondagi forma orqali birinchi mavzuni yarating."
                />
              ) : (
                <div className="space-y-3">
                  {courseQuery.data.modules.map((moduleItem) => (
                    <div className="rounded-2xl border border-border/70 p-4" key={moduleItem.id}>
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold">{moduleItem.title}</p>
                            <Badge variant="neutral">{moduleItem.lessons.length} dars</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{moduleItem.description}</p>
                        </div>
                        <Button
                          onClick={() => deleteModuleMutation.mutate(moduleItem.id)}
                          size="icon"
                          variant="ghost"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {moduleItem.lessons.map((lesson) => (
                          <div
                            className="flex items-center justify-between rounded-2xl bg-muted/70 px-4 py-3"
                            key={lesson.id}
                          >
                            <div>
                              <p className="font-medium">{lesson.title}</p>
                              <p className="text-sm text-muted-foreground">{lesson.duration}</p>
                            </div>
                            <div className="flex gap-2">
                              <Button asChild size="sm" variant="outline">
                                <Link href={`/teacher/lessons/${lesson.id}`}>Ko&apos;rish</Link>
                              </Button>
                              <Button asChild size="sm" variant="outline">
                                <Link href="/teacher/topics">Tahrirlash</Link>
                              </Button>
                              <Button
                                onClick={() => deleteLessonMutation.mutate(lesson.id)}
                                size="icon"
                                variant="ghost"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3">
                        <Button
                          onClick={() => setSelectedModuleId(moduleItem.id)}
                          variant={activeModule?.id === moduleItem.id ? "primary" : "outline"}
                        >
                          Faol qilish
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Yangi mavzu</CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  className="space-y-4"
                  onSubmit={moduleForm.handleSubmit((values) => createModuleMutation.mutate(values))}
                >
                  <div className="space-y-2">
                    <Label htmlFor="moduleTitle">Mavzu nomi</Label>
                    <Input id="moduleTitle" {...moduleForm.register("title")} />
                    {moduleForm.formState.errors.title ? (
                      <p className="text-sm text-danger">
                        {moduleForm.formState.errors.title.message}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="moduleDescription">Qisqacha tavsif</Label>
                    <Textarea id="moduleDescription" {...moduleForm.register("description")} />
                  </div>
                  <Button disabled={createModuleMutation.isPending} type="submit">
                    Mavzu qo&apos;shish
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tanlangan mavzu ichiga yangi dars</CardTitle>
              </CardHeader>
              <CardContent>
                {!activeModule ? (
                  <EmptyState
                    embedded
                    title="Mavzu tanlanmagan"
                    description="Avval kurs tarkibida kamida bitta mavzu bo'lsin."
                  />
                ) : (
                  <form
                    className="space-y-4"
                    onSubmit={lessonForm.handleSubmit((values) => createLessonMutation.mutate(values))}
                  >
                    <div className="rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
                      Dars tanlangan mavzu ichiga biriktiriladi: <strong>{activeModule.title}</strong>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lessonTitle">Dars nomi</Label>
                      <Input id="lessonTitle" {...lessonForm.register("title")} />
                      {lessonForm.formState.errors.title ? (
                        <p className="text-sm text-danger">
                          {lessonForm.formState.errors.title.message}
                        </p>
                      ) : null}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lessonDescription">Qisqacha mazmun</Label>
                      <Textarea id="lessonDescription" {...lessonForm.register("description")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lessonContent">Asosiy mazmun</Label>
                      <Textarea className="min-h-40" id="lessonContent" {...lessonForm.register("content")} />
                      {lessonForm.formState.errors.content ? (
                        <p className="text-sm text-danger">
                          {lessonForm.formState.errors.content.message}
                        </p>
                      ) : null}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lessonHomework">Uy vazifasi</Label>
                      <Textarea id="lessonHomework" {...lessonForm.register("homework")} />
                    </div>
                    <Button disabled={createLessonMutation.isPending} type="submit">
                      Dars qo&apos;shish
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
