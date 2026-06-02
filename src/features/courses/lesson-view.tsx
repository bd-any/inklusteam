"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  Download,
  FileImage,
  Package,
  PlayCircle,
  Target,
} from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MaterialLibrary } from "@/features/materials/material-library";
import { sharedService } from "@/lib/api/services";
import { cn } from "@/lib/utils";
import type { Material } from "@/types";

function dedupeMaterials(materials: Material[]) {
  return Array.from(new Map(materials.map((item) => [item.id, item])).values());
}

function getInlineMediaSource(material: Material) {
  return material.previewUrl ?? material.downloadUrl;
}

function getStatusLabel(status: "not-started" | "in-progress" | "completed") {
  switch (status) {
    case "completed":
      return "Yakunlangan";
    case "in-progress":
      return "Jarayonda";
    default:
      return "Boshlanmagan";
  }
}

function getStatusBadgeVariant(status: "not-started" | "in-progress" | "completed") {
  switch (status) {
    case "completed":
      return "success" as const;
    case "in-progress":
      return "primary" as const;
    default:
      return "neutral" as const;
  }
}

export function LessonView({
  lessonId,
  role = "student",
}: {
  lessonId: string;
  role?: "student" | "teacher";
}) {
  const queryClient = useQueryClient();
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const { data: lesson, isLoading } = useQuery({
    queryKey: ["lesson", lessonId],
    queryFn: () => sharedService.getLesson(lessonId),
  });

  const completeMutation = useMutation({
    mutationFn: async (payload: {
      lessonId: string;
      courseId: string;
      moduleId: string;
      microLessonId?: string;
      status: "in_progress" | "completed";
      progressPercent?: number;
      successMessage: string;
      nextTopicId?: string;
    }) => {
      await sharedService.updateLessonProgress({
        courseId: payload.courseId,
        moduleId: payload.moduleId,
        lessonId: payload.lessonId,
        microLessonId: payload.microLessonId,
        status: payload.status,
        progressPercent: payload.progressPercent,
      });

      return payload;
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "O'zlashtirish holatini saqlab bo'lmadi",
      );
    },
    onSuccess: async (payload) => {
      toast.success(payload.successMessage);
      if (payload.nextTopicId) {
        setSelectedTopicId(payload.nextTopicId);
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["lesson", lessonId] }),
        queryClient.invalidateQueries({ queryKey: ["student-assigned-lessons"] }),
      ]);
    },
  });

  const allMaterials = useMemo(
    () =>
      dedupeMaterials([
        ...(lesson?.moduleMaterials ?? []),
        ...(lesson?.materials ?? []),
      ]),
    [lesson],
  );
  const inlineMediaMaterials = useMemo(
    () =>
      allMaterials.filter((item) =>
        item.type === "image" || item.type === "video",
      ),
    [allMaterials],
  );
  const libraryMaterials = useMemo(
    () =>
      allMaterials.filter(
        (item) => item.type !== "image" && item.type !== "video",
      ),
    [allMaterials],
  );
  const selectedTopic = useMemo(() => {
    if (!lesson?.topics.length) {
      return null;
    }

    return (
      lesson.topics.find((topic) => topic.id === selectedTopicId) ?? lesson.topics[0]
    );
  }, [lesson, selectedTopicId]);
  const selectedTopicIndex = useMemo(() => {
    if (!lesson?.topics.length || !selectedTopic) {
      return -1;
    }

    return lesson.topics.findIndex((topic) => topic.id === selectedTopic.id);
  }, [lesson, selectedTopic]);
  const nextTopic = useMemo(() => {
    if (!lesson?.topics.length || selectedTopicIndex < 0) {
      return null;
    }

    return lesson.topics[selectedTopicIndex + 1] ?? null;
  }, [lesson, selectedTopicIndex]);

  useEffect(() => {
    if (!lesson) {
      return;
    }

    setSelectedTopicId((current) => {
      if (current && lesson.topics.some((topic) => topic.id === current)) {
        return current;
      }

      return lesson.progress.nextTopicId ?? lesson.topics[0]?.id ?? null;
    });
  }, [lesson]);

  if (isLoading) {
    return <LoadingGrid count={2} />;
  }

  if (!lesson) {
    return (
      <EmptyState
        title="Dars topilmadi"
        description="Dars ma'lumotlarini yuklashda xatolik yuz berdi."
      />
    );
  }

  async function handleDownload(material: Material) {
    try {
      setDownloadingId(material.id);
      await sharedService.downloadMaterial(material.id, material.title);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Materialni yuklab bo'lmadi",
      );
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleCompleteSelectedTopic() {
    const currentLesson = lesson;

    if (!currentLesson || !selectedTopic) {
      return;
    }

    await completeMutation.mutateAsync({
      lessonId: currentLesson.id,
      courseId: currentLesson.courseId,
      moduleId: currentLesson.moduleId,
      microLessonId: selectedTopic.id,
      status: "completed",
      progressPercent: 100,
      successMessage: `"${selectedTopic.title}" bo'limi yakunlandi`,
      nextTopicId: nextTopic?.id,
    });
  }

  async function handleCompleteLesson() {
    const currentLesson = lesson;

    if (!currentLesson) {
      return;
    }

    await completeMutation.mutateAsync({
      lessonId: currentLesson.id,
      courseId: currentLesson.courseId,
      moduleId: currentLesson.moduleId,
      status: "completed",
      progressPercent: 100,
      successMessage: "Mavzu yakunlandi",
    });
  }

  const studentControlsEnabled = role === "student";
  const topicCountLabel =
    lesson.progress.totalTopics > 1
      ? `${lesson.progress.completedTopics} / ${lesson.progress.totalTopics} bo'lim`
      : lesson.progress.status === "completed"
        ? "Mavzu yakunlangan"
        : "Mavzu davom etmoqda";

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Mavzu"
        title={lesson.title}
        description={lesson.summary}
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href={role === "teacher" ? "/teacher/ai-helper" : "/student/ai"}>
                <Bot className="h-4 w-4" />
                {role === "teacher" ? "AI yordamchi" : "AI tavsiya"}
              </Link>
            </Button>
            <Button>
              <Link className="inline-flex items-center gap-2" href={role === "teacher" ? "/teacher/topics" : "/student/tests"}>
                <Compass className="h-4 w-4" />
                {role === "teacher" ? "Mavzular" : "Testlar"}
              </Link>
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="flex flex-wrap items-center gap-2 p-5">
          {lesson.subject ? <Badge variant="neutral">{lesson.subject}</Badge> : null}
          {lesson.courseTitle ? <Badge variant="neutral">{lesson.courseTitle}</Badge> : null}
          {lesson.moduleSubject ? <Badge variant="neutral">{lesson.moduleSubject}</Badge> : null}
          {lesson.moduleTitle ? <Badge variant="neutral">{lesson.moduleTitle}</Badge> : null}
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Mavzu ko'rinishi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-3xl border border-border/70 bg-muted/30 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Dars bo'yicha holat</p>
                    <p className="mt-1 text-base font-semibold">{topicCountLabel}</p>
                  </div>
                  <Badge variant={getStatusBadgeVariant(lesson.progress.status)}>
                    {lesson.progress.percent}%
                  </Badge>
                </div>
                <Progress className="mt-4" value={lesson.progress.percent} />
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-foreground">Qisqacha mazmun</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {lesson.summary || "Mavzu mazmuni shu sahifada ko'rsatiladi."}
                  </p>
                </div>
                {lesson.contentSections.length ? (
                  <div className="space-y-4 rounded-3xl border border-border/70 p-5">
                    {lesson.contentSections.map((section) => (
                      <div className="space-y-2" key={section.title}>
                        <h3 className="text-lg font-semibold">{section.title}</h3>
                        <p className="text-sm leading-6 text-muted-foreground">
                          {section.body}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>

          {selectedTopic ? (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle>{selectedTopic.title}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {selectedTopic.summary || "Tanlangan bo'lim mazmuni"}
                    </p>
                  </div>
                  <Badge variant={getStatusBadgeVariant(selectedTopic.status)}>
                    {getStatusLabel(selectedTopic.status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-muted/40 p-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Bo'lim o'zlashtirilishi
                    </p>
                    <p className="text-sm text-muted-foreground">{selectedTopic.duration}</p>
                  </div>
                  <Badge variant="neutral">{selectedTopic.progressPercent}%</Badge>
                </div>
                {selectedTopic.contentSections.length ? (
                  selectedTopic.contentSections.map((section) => (
                    <div className="space-y-2" key={`${selectedTopic.id}-${section.title}`}>
                      <h3 className="text-lg font-semibold">{section.title}</h3>
                      <p className="text-sm leading-6 text-muted-foreground">
                        {section.body}
                      </p>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    embedded
                    title="Bo'lim matni hali tayyor emas"
                    description="Kontent qo'shilganda bu yerda ko'rinadi."
                  />
                )}

                {studentControlsEnabled ? (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      disabled={
                        completeMutation.isPending || selectedTopic.status === "completed"
                      }
                      onClick={() => void handleCompleteSelectedTopic()}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Bo'limni yakunlash
                    </Button>
                    {nextTopic ? (
                      <Button
                        variant="outline"
                        onClick={() => setSelectedTopicId(nextTopic.id)}
                      >
                        Keyingi bo'lim
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle>Materiallar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {inlineMediaMaterials.length ? (
                <div className="space-y-4">
                  {inlineMediaMaterials.map((material) => {
                    const source = getInlineMediaSource(material);

                    if (!source) {
                      return null;
                    }

                    return (
                      <div
                        className="overflow-hidden rounded-3xl border border-border/70 bg-card"
                        key={material.id}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate font-semibold">{material.title}</p>
                              <Badge variant="neutral">
                                {material.type === "video" ? "VIDEO" : "IMAGE"}
                              </Badge>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {material.description || material.attachedTo}
                            </p>
                          </div>
                          <Button
                            disabled={
                              material.downloadable === false ||
                              downloadingId === material.id
                            }
                            variant="outline"
                            onClick={() => void handleDownload(material)}
                          >
                            <Download className="h-4 w-4" />
                            {downloadingId === material.id ? "Jarayonda..." : "Yuklab olish"}
                          </Button>
                        </div>
                        {material.type === "video" ? (
                          <div className="bg-black">
                            <video
                              className="aspect-video w-full"
                              controls
                              playsInline
                              preload="metadata"
                              src={source}
                            />
                          </div>
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            alt={material.title}
                            className="max-h-[32rem] w-full object-contain bg-muted/20"
                            src={source}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-border/70 bg-muted/30 p-5 text-sm text-muted-foreground">
                  Ushbu dars uchun ichki video yoki rasm materiallari hali biriktirilmagan.
                </div>
              )}

              {libraryMaterials.length ? (
                <MaterialLibrary materials={libraryMaterials} showAttachment={false} />
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Uy vazifasi va natijalar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {lesson.homework ? (
                <div className="rounded-2xl border border-border/70 p-4 text-sm leading-6 text-muted-foreground">
                  {lesson.homework}
                </div>
              ) : (
                <div className="rounded-2xl bg-muted/70 p-4 text-sm text-muted-foreground">
                  Ushbu mavzu uchun alohida uy vazifasi hali kiritilmagan.
                </div>
              )}
              {studentControlsEnabled && !lesson.topics.length ? (
                <Button
                  disabled={
                    completeMutation.isPending || lesson.progress.status === "completed"
                  }
                  onClick={() => void handleCompleteLesson()}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Mavzuni yakunlash
                </Button>
              ) : null}
              <Button asChild variant="outline">
                <Link href={role === "teacher" ? "/teacher/tests" : "/student/tests"}>
                  {role === "teacher" ? "Baholashlarni boshqarish" : "Test natijalarini ko'rish"}
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>O'zlashtirish va navbat</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-3xl bg-muted/40 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      O'zlashtirish ko'rsatkichi
                    </p>
                    <p className="text-sm text-muted-foreground">{topicCountLabel}</p>
                  </div>
                  <Badge variant={getStatusBadgeVariant(lesson.progress.status)}>
                    {getStatusLabel(lesson.progress.status)}
                  </Badge>
                </div>
                <Progress className="mt-4" value={lesson.progress.percent} />
              </div>

              {studentControlsEnabled && nextTopic ? (
                <Button
                  className="w-full justify-between"
                  variant="outline"
                  onClick={() => setSelectedTopicId(nextTopic.id)}
                >
                  Keyingi bo'limni ochish
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bo'limlar ketma-ketligi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {lesson.topics.length ? (
                lesson.topics.map((topic) => (
                  <button
                    className={cn(
                      "w-full rounded-3xl border px-4 py-4 text-left transition-colors",
                      selectedTopic?.id === topic.id
                        ? "border-primary bg-primary/5"
                        : "border-border/70 bg-card hover:bg-muted/40",
                    )}
                    key={topic.id}
                    onClick={() => setSelectedTopicId(topic.id)}
                    type="button"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{topic.order}. {topic.title}</p>
                          <Badge variant={getStatusBadgeVariant(topic.status)}>
                            {getStatusLabel(topic.status)}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {topic.summary || topic.duration}
                        </p>
                      </div>
                      {topic.status === "completed" ? (
                        <CheckCircle2 className="h-5 w-5 text-sky-500" />
                      ) : topic.status === "in-progress" ? (
                        <PlayCircle className="h-5 w-5 text-primary" />
                      ) : (
                        <Target className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                      <span>{topic.duration}</span>
                      <span>{topic.progressPercent}%</span>
                    </div>
                    <Progress className="mt-2" value={topic.progressPercent} />
                  </button>
                ))
              ) : (
                <div className="rounded-3xl border border-dashed border-border/70 bg-muted/30 p-5 text-sm text-muted-foreground">
                  Bu mavzu yakka dars ko'rinishida berilgan. Kontentni ko'rib, so'ng
                  yakunlash tugmasidan foydalaning.
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>O'quv maqsadlari</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {lesson.objectives.length ? (
                lesson.objectives.map((objective) => (
                  <div className="flex items-start gap-3" key={objective}>
                    <div className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary">
                      <Target className="h-4 w-4" />
                    </div>
                    <p className="text-sm">{objective}</p>
                  </div>
                ))
              ) : (
                <EmptyState
                  embedded
                  title="Hozircha maqsadlar yo'q"
                  description="Ushbu dars uchun maqsadlar hali kiritilmagan."
                />
              )}
            </CardContent>
          </Card>

          {lesson.packageIds.length ? (
            <Card>
              <CardHeader>
                <CardTitle>Paketlar</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {lesson.packageIds.map((packageId) => (
                  <Button
                    asChild
                    className="w-full justify-start"
                    key={packageId}
                    variant="outline"
                  >
                    <Link href={`/${role}/packages/${packageId}`}>
                      <Package className="h-4 w-4" />
                      Paket sahifasini ochish
                    </Link>
                  </Button>
                ))}
              </CardContent>
            </Card>
          ) : null}

          {inlineMediaMaterials.length ? (
            <Card>
              <CardHeader>
                <CardTitle>Media ko'rinishi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {inlineMediaMaterials.map((material) => (
                  <div
                    className="flex items-center gap-3 rounded-2xl border border-border/70 p-4"
                    key={`media-summary-${material.id}`}
                  >
                    <div className="rounded-2xl bg-muted p-3 text-muted-foreground">
                      {material.type === "video" ? (
                        <PlayCircle className="h-5 w-5" />
                      ) : (
                        <FileImage className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{material.title}</p>
                      <p className="text-sm text-muted-foreground">{material.size}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
