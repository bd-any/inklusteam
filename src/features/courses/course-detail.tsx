"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock3, Layers3 } from "lucide-react";

import { CompetencyRadarChart } from "@/components/charts/competency-radar-chart";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { sharedService } from "@/lib/api/services";
import { LoadingGrid } from "@/components/shared/loading-grid";

export function CourseDetail({
  courseId,
  role = "student",
}: {
  courseId: string;
  role?: "student" | "teacher" | "admin";
}) {
  const { data: course, isLoading } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => sharedService.getCourse(courseId),
  });

  if (isLoading) {
    return <LoadingGrid count={2} />;
  }

  if (!course) {
    return (
      <EmptyState
        title="Kurs topilmadi"
        description="Kurs ma'lumotlarini yuklashda xatolik yuz berdi."
      />
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={course.category}
        title={course.title}
        description={course.description}
        action={
          course.nextLessonId ? (
            <Button asChild>
              <Link href={`/${role}/lessons/${course.nextLessonId}`}>
                Keyingi dars <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          ) : undefined
        }
      />
      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Dars to'plami haqida</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 md:grid-cols-3">
                <div className="rounded-2xl bg-muted/70 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock3 className="h-4 w-4" />
                    Davomiylik
                  </div>
                  <p className="text-lg font-semibold">{course.duration || "Hozircha ma'lumot yo'q"}</p>
                </div>
                <div className="rounded-2xl bg-muted/70 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <Layers3 className="h-4 w-4" />
                    Modullar
                  </div>
                  <p className="text-lg font-semibold">{course.modules.length}</p>
                </div>
                <div className="rounded-2xl bg-muted/70 p-4">
                  <div className="mb-2 text-sm text-muted-foreground">O'zlashtirish</div>
                  <p className="text-lg font-semibold">
                    {course.progress > 0 ? `${course.progress}%` : "Hozircha ma'lumot yo'q"}
                  </p>
                </div>
              </div>
              {course.progress > 0 ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Kurs o'zlashtirilishi</span>
                    <span className="font-semibold">{course.progress}%</span>
                  </div>
                  <Progress value={course.progress} />
                </div>
              ) : null}
              {course.tags.length ? (
                <div className="flex flex-wrap gap-2">
                  {course.tags.map((tag) => (
                    <Badge key={tag} variant="neutral">
                      {tag}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Mavzular va darslar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {course.modules.length ? course.modules.map((module) => (
                <div
                  className="rounded-2xl border border-border/70 bg-muted/30 p-4"
                  key={module.id}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{module.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {module.description}
                      </p>
                    </div>
                    <Badge variant="primary">{module.progress}%</Badge>
                  </div>
                  <div className="space-y-2">
                    {module.lessons.map((lesson) => (
                      <div
                        className="flex items-center justify-between rounded-2xl bg-card px-4 py-3 text-sm"
                        key={lesson.id}
                      >
                        <div>
                          <p className="font-medium">{lesson.title}</p>
                          <p className="text-muted-foreground">{lesson.duration}</p>
                        </div>
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/${role}/lessons/${lesson.id}`}>Ochish</Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )) : (
                <EmptyState
                  embedded
                  title="Hozircha modullar mavjud emas"
                  description="Kurs tarkibi hali to'ldirilmagan."
                />
              )}
            </CardContent>
          </Card>
        </div>
        <CompetencyRadarChart data={course.competencies} />
      </div>
    </div>
  );
}
