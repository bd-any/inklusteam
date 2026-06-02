"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { sharedService } from "@/lib/api/services";

export function StudentLessons() {
  const lessonsQuery = useQuery({
    queryKey: ["student-assigned-lessons"],
    queryFn: () => sharedService.getStudentAssignedLessons(),
  });

  const lessonGroups = useMemo(
    () => lessonsQuery.data ?? [],
    [lessonsQuery.data],
  );

  const totalLessons = useMemo(
    () =>
      lessonGroups.reduce(
        (sum, group) =>
          sum +
          group.modules.reduce(
            (moduleSum, moduleItem) => moduleSum + moduleItem.lessons.length,
            0,
          ),
        0,
      ),
    [lessonGroups],
  );

  if (lessonsQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Darslar"
        description="Sizga biriktirilgan darslar, mavzular, fayllar va natija oqimlari shu yerda."
        action={
          <Button asChild variant="outline">
            <Link href="/student/chat">Yordam suhbati</Link>
          </Button>
        }
      />

      {lessonsQuery.isError ? (
        <EmptyState
          title="Darslarni yuklab bo'lmadi"
          description={
            lessonsQuery.error instanceof Error
              ? lessonsQuery.error.message
              : "Biriktirilgan darslarni yuklashda xatolik yuz berdi."
          }
        />
      ) : !lessonGroups.length ? (
        <EmptyState
          title="Hozircha darslar mavjud emas"
          description="Sizga guruh orqali kurs biriktirilganda darslar shu yerda avtomatik ko'rinadi."
        />
      ) : totalLessons === 0 ? (
        <div className="space-y-4">
          {lessonGroups.map((group) => (
            <Card key={group.id}>
              <CardHeader>
                <CardTitle>{group.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <EmptyState
                  embedded
                  title="Mavzular hali kiritilmagan"
                  description="Ushbu dars to'plami uchun darslar paydo bo'lganda shu yerda ko'rinadi."
                />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {lessonGroups.map((group) => (
            <Card key={group.id}>
              <CardHeader>
                <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <CardTitle>{group.title}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">{group.description}</p>
                  </div>
                  {group.subject ? <Badge variant="neutral">{group.subject}</Badge> : null}
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                {(() => {
                  const allLessons = group.modules.flatMap((moduleItem) => moduleItem.lessons);
                  const completedLessons = allLessons.filter(
                    (lesson) => lesson.status === "completed",
                  ).length;
                  const averageProgress = allLessons.length
                    ? Math.round(
                        allLessons.reduce(
                          (sum, lesson) => sum + (lesson.progressPercent ?? 0),
                          0,
                        ) / allLessons.length,
                      )
                    : 0;

                  return (
                    <div className="rounded-3xl border border-border/70 bg-muted/40 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            Kurs bo'yicha o'zlashtirish
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {completedLessons} / {allLessons.length} dars yakunlangan
                          </p>
                        </div>
                        <Badge variant="primary">{averageProgress}%</Badge>
                      </div>
                      <Progress className="mt-3" value={averageProgress} />
                    </div>
                  );
                })()}
                {group.modules
                  .filter((moduleItem) => moduleItem.lessons.length > 0)
                  .map((moduleItem) => (
                    <div className="space-y-3" key={moduleItem.id}>
                      <div>
                        <p className="font-semibold">{moduleItem.title}</p>
                        <p className="text-sm text-muted-foreground">{moduleItem.description}</p>
                      </div>
                      {moduleItem.lessons.map((lesson) => (
                        <div className="rounded-2xl border border-border/70 p-4" key={lesson.id}>
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-semibold">{lesson.title}</p>
                                <Badge
                                  variant={
                                    lesson.status === "completed"
                                      ? "success"
                                      : lesson.status === "in-progress"
                                        ? "primary"
                                        : "neutral"
                                  }
                                >
                                  {lesson.status === "completed"
                                    ? "Yakunlangan"
                                    : lesson.status === "in-progress"
                                      ? "Jarayonda"
                                      : "Navbatda"}
                                </Badge>
                                {group.subject ? <Badge variant="neutral">{group.subject}</Badge> : null}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {group.title} • {lesson.moduleTitle}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {lesson.duration}
                                {lesson.topicsCount > 0
                                  ? ` • ${lesson.completedTopicsCount} / ${lesson.topicsCount} bo'lim`
                                  : ""}
                              </p>
                              <div className="max-w-sm space-y-2 pt-2">
                                <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                                  <span>O'zlashtirish</span>
                                  <span>{lesson.progressPercent}%</span>
                                </div>
                                <Progress value={lesson.progressPercent} />
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <Button asChild variant="outline">
                                <Link href={`/student/lessons/${lesson.id}`}>Mavzuni ochish</Link>
                              </Button>
                              <Button asChild variant="outline">
                                <Link href="/student/tests">Natijalarni ko'rish</Link>
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
