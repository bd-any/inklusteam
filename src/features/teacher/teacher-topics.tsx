"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { SearchableMultiSelect } from "@/components/shared/searchable-multi-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MaterialLibrary } from "@/features/materials/material-library";
import { TeacherMaterialActionsList } from "@/features/materials/teacher-material-actions-list";
import { sharedService, teacherService } from "@/lib/api/services";
import {
  topicEditorSchema,
  type TopicEditorValues,
} from "@/lib/validators/forms";

function getLessonStatusLabel(status: string) {
  switch (status) {
    case "completed":
      return "Yakunlangan";
    case "in-progress":
      return "Jarayonda";
    case "available":
      return "Mavjud";
    case "locked":
      return "Yopiq";
    default:
      return "Kutilmoqda";
  }
}

export function TeacherTopics() {
  const queryClient = useQueryClient();
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [courseSearchIds, setCourseSearchIds] = useState<string[]>([]);

  const coursesQuery = useQuery({
    queryKey: ["teacher-courses"],
    queryFn: () => teacherService.getCourses(),
  });

  const activeCourseId = selectedCourseId || coursesQuery.data?.[0]?.id || "";

  const courseQuery = useQuery({
    queryKey: ["teacher-topics-course", activeCourseId],
    queryFn: () => sharedService.getCourse(activeCourseId),
    enabled: Boolean(activeCourseId),
  });

  const lessonOptions = useMemo(
    () =>
      courseQuery.data?.modules.flatMap((moduleItem) =>
        moduleItem.lessons.map((lesson) => ({
          ...lesson,
          moduleTitle: moduleItem.title,
        })),
      ) ?? [],
    [courseQuery.data],
  );

  useEffect(() => {
    if (!selectedLessonId && lessonOptions[0]?.id) {
      setSelectedLessonId(lessonOptions[0].id);
    }
  }, [lessonOptions, selectedLessonId]);

  const lessonQuery = useQuery({
    queryKey: ["teacher-topic-detail", selectedLessonId],
    queryFn: () => sharedService.getLesson(selectedLessonId),
    enabled: Boolean(selectedLessonId),
  });

  const form = useForm<TopicEditorValues>({
    resolver: zodResolver(topicEditorSchema),
    defaultValues: {
      title: "",
      summary: "",
      content: "",
      homework: "",
    },
  });

  useEffect(() => {
    if (!lessonQuery.data) {
      return;
    }

    form.reset({
      title: lessonQuery.data.title,
      summary: lessonQuery.data.summary,
      content: lessonQuery.data.contentSections
        .map((section) => `${section.title}\n${section.body}`)
        .join("\n\n"),
      homework: lessonQuery.data.homework ?? "",
    });
  }, [form, lessonQuery.data]);

  const updateMutation = useMutation({
    mutationFn: (values: TopicEditorValues) =>
      teacherService.updateTopic(selectedLessonId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-topic-detail", selectedLessonId] });
      queryClient.invalidateQueries({ queryKey: ["lesson", selectedLessonId] });
      queryClient.invalidateQueries({ queryKey: ["teacher-topics-course", activeCourseId] });
      toast.success("Mavzu yangilandi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Mavzuni saqlab bo'lmadi");
    },
  });

  function refreshTopicData() {
    queryClient.invalidateQueries({ queryKey: ["teacher-topic-detail", selectedLessonId] });
    queryClient.invalidateQueries({ queryKey: ["lesson", selectedLessonId] });
    queryClient.invalidateQueries({ queryKey: ["teacher-topics-course", activeCourseId] });
    queryClient.invalidateQueries({ queryKey: ["materials"] });
  }

  if (coursesQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mavzular"
        description="Dars ichidagi mavzularni tahrirlang, uy vazifasini yangilang va materiallarni boshqaring."
      />

      {!coursesQuery.data?.length ? (
        <EmptyState
          title="Hozircha dars to'plami yo'q"
          description="Mavzu boshqaruvi uchun avval dars to'plami yarating."
        />
      ) : (
        <>
        <div className="grid gap-4 xl:grid-cols-[minmax(20rem,0.8fr)_minmax(28rem,1.2fr)]">
          <Card>
            <CardHeader>
              <CardTitle>Darslar va mavzular</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <SearchableMultiSelect
                emptyText="Mos kurs topilmadi."
                onChange={(nextValues) => {
                  setCourseSearchIds(nextValues);
                  const nextCourseId = nextValues[0] ?? "";
                  if (nextCourseId) {
                    setSelectedCourseId(nextCourseId);
                    setSelectedLessonId("");
                  }
                }}
                options={(coursesQuery.data ?? []).map((course) => ({
                  value: course.id,
                  label: course.title,
                  description: course.description,
                  meta: course.level || undefined,
                }))}
                searchPlaceholder="Kursni qidiring"
                title="Kurslar"
                values={courseSearchIds.length ? courseSearchIds : activeCourseId ? [activeCourseId] : []}
              />

              {courseQuery.data ? (
                <div className="grid gap-3 md:grid-cols-3">
                  <div className="rounded-2xl bg-muted/70 p-4">
                    <p className="text-sm text-muted-foreground">Fan</p>
                    <p className="mt-1 font-semibold">
                      {courseQuery.data.category || "Ko'rsatilmagan"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-muted/70 p-4">
                    <p className="text-sm text-muted-foreground">Mavzular</p>
                    <p className="mt-1 font-semibold">{courseQuery.data.modules.length}</p>
                  </div>
                  <div className="rounded-2xl bg-muted/70 p-4">
                    <p className="text-sm text-muted-foreground">Darslar</p>
                    <p className="mt-1 font-semibold">{lessonOptions.length}</p>
                  </div>
                </div>
              ) : null}

              {!courseQuery.data?.modules.length ? (
                <EmptyState
                  embedded
                  title="Hozircha mavzular mavjud emas"
                  description="Tanlangan kurs uchun mavzular va darslar hali qo'shilmagan."
                />
              ) : (
                <div className="space-y-3">
                  {courseQuery.data.modules.map((moduleItem) => (
                    <div className="rounded-2xl border border-border/70 p-4" key={moduleItem.id}>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold">{moduleItem.title}</p>
                            {courseQuery.data.category ? (
                              <Badge variant="neutral">{courseQuery.data.category}</Badge>
                            ) : null}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {moduleItem.description || "Tavsif kiritilmagan."}
                          </p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {moduleItem.lessons.map((lesson) => (
                          <button
                            className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm transition ${
                              selectedLessonId === lesson.id
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted/70 hover:bg-muted"
                            }`}
                            key={lesson.id}
                            onClick={() => {
                              setSelectedLessonId(lesson.id);
                            }}
                            type="button"
                          >
                            <div>
                              <p className="font-semibold">{lesson.title}</p>
                              <p className="text-xs opacity-80">{lesson.duration}</p>
                            </div>
                            <span>{getLessonStatusLabel(lesson.status)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="space-y-2">
                <CardTitle>Mavzuni tahrirlash</CardTitle>
                {courseQuery.data ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="neutral">{courseQuery.data.title}</Badge>
                    {courseQuery.data.category ? (
                      <Badge variant="neutral">{courseQuery.data.category}</Badge>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {!selectedLessonId ? (
                <EmptyState
                  embedded
                  title="Mavzu tanlanmagan"
                  description="Chap tomondan biror mavzuni tanlang."
                />
              ) : lessonQuery.isLoading ? (
                <LoadingGrid count={1} />
              ) : !lessonQuery.data ? (
                <EmptyState
                  embedded
                  title="Mavzu topilmadi"
                  description="Tanlangan mavzu ma'lumotlarini yuklab bo'lmadi."
                />
              ) : (
                <>
                  <form
                    className="space-y-4"
                    onSubmit={form.handleSubmit((values) => updateMutation.mutate(values))}
                  >
                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
                        <p className="font-semibold text-foreground">Fan</p>
                        <p className="mt-1">
                          {courseQuery.data?.category || "Ko'rsatilmagan"}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
                        <p className="font-semibold text-foreground">Mavzu</p>
                        <p className="mt-1">{lessonQuery.data.moduleTitle}</p>
                      </div>
                      <div className="rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
                        <p className="font-semibold text-foreground">Dars</p>
                        <p className="mt-1">{lessonQuery.data.title}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="topicTitle">Sarlavha</Label>
                      <input
                        className="flex h-11 w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm outline-none transition focus-visible:border-primary"
                        id="topicTitle"
                        {...form.register("title")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="topicSummary">Qisqacha mazmun</Label>
                      <Textarea className="min-h-24" id="topicSummary" {...form.register("summary")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="topicContent">Asosiy mazmun</Label>
                      <Textarea className="min-h-56" id="topicContent" {...form.register("content")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="topicHomework">Uy vazifasi</Label>
                      <Textarea className="min-h-24" id="topicHomework" {...form.register("homework")} />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button disabled={updateMutation.isPending} type="submit">
                        {updateMutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
                      </Button>
                      <Button asChild variant="outline">
                        <Link
                          href={`/teacher/materials/upload?courseId=${activeCourseId}&moduleId=${lessonQuery.data.moduleId}&lessonId=${selectedLessonId}`}
                        >
                          Dars materiali
                        </Link>
                      </Button>
                      <Button asChild variant="outline">
                        <Link
                          href={`/teacher/materials/upload?courseId=${activeCourseId}&moduleId=${lessonQuery.data.moduleId}`}
                        >
                          Mavzu materiali
                        </Link>
                      </Button>
                      <Button asChild variant="outline">
                        <Link href={`/teacher/lessons/${selectedLessonId}`}>Mavzuni ko'rish</Link>
                      </Button>
                    </div>
                  </form>
                </>
              )}
            </CardContent>
          </Card>
        </div>
        {lessonQuery.data ? (
          <Card className="overflow-hidden">
            <CardHeader className="border-b border-border/70 bg-muted/25">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <CardTitle>Materiallar markazi</CardTitle>
                  <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                    Talabaga ko'rinadigan fayl kartalari va o'qituvchi boshqaruv amallari
                    alohida tartibda joylashtirilgan.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline">
                    <Link
                      href={`/teacher/materials/upload?courseId=${activeCourseId}&moduleId=${lessonQuery.data.moduleId}`}
                    >
                      Mavzuga material yuklash
                    </Link>
                  </Button>
                  <Button >
                    <Link className="text-sm"
                      href={`/teacher/materials/upload?courseId=${activeCourseId}&moduleId=${lessonQuery.data.moduleId}&lessonId=${selectedLessonId}`}
                    >
                      Darsga material yuklash
                    </Link>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-8 p-5 md:p-6">
              {[
                {
                  title: "Mavzu materiallari",
                  description: "Mavzu doirasidagi barcha darslarda foydalaniladigan fayllar.",
                  materials: lessonQuery.data.moduleMaterials ?? [],
                },
                {
                  title: "Dars materiallari",
                  description: "Faqat ushbu tanlangan darsga biriktirilgan fayllar.",
                  materials: lessonQuery.data.materials,
                },
              ].map((section) => (
                <section className="space-y-4" key={section.title}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">{section.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{section.description}</p>
                    </div>
                    <Badge variant="neutral">{section.materials.length} ta fayl</Badge>
                  </div>
                  <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(22rem,0.95fr)]">
                    <div className="space-y-3 rounded-lg border border-border/70 bg-muted/20 p-4">
                      <p className="text-sm font-semibold text-foreground">Talaba ko'rinishi</p>
                      <MaterialLibrary
                        columns="single"
                        materials={section.materials}
                        showAttachment={false}
                      />
                    </div>
                    <div className="space-y-3 rounded-lg border border-border/70 bg-card p-4">
                      <p className="text-sm font-semibold text-foreground">O'qituvchi amallari</p>
                      <TeacherMaterialActionsList
                        materials={section.materials}
                        onChanged={refreshTopicData}
                        title={section.title}
                      />
                    </div>
                  </div>
                </section>
              ))}
            </CardContent>
          </Card>
        ) : null}
        </>
      )}
    </div>
  );
}
