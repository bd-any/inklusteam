"use client";

import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Accessibility, BookOpen, ClipboardCheck, FlaskConical } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { apiRequest } from "@/lib/api/http";
import { publicService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";

export function PublicCourseDetailPage({ courseId }: { courseId: string }) {
  const { user } = useAuth();
  const courseQuery = useQuery({
    queryKey: ["public-course", courseId],
    queryFn: () => publicService.getCourse(courseId),
  });
  const enrollMutation = useMutation({
    mutationFn: () =>
      apiRequest<Record<string, unknown>>(`/courses/${courseId}/enroll`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
    onSuccess: () => toast.success("Modulga yozildingiz"),
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Modulga yozilishda xatolik"),
  });

  if (courseQuery.isLoading) {
    return (
      <PublicShell>
        <main className="mx-auto max-w-7xl px-4 py-10 md:px-6">
          <LoadingGrid count={4} />
        </main>
      </PublicShell>
    );
  }

  const course = courseQuery.data;
  if (!course) {
    return (
      <PublicShell>
        <main className="mx-auto max-w-7xl px-4 py-10 md:px-6">
          <EmptyState title="Modul topilmadi" description="Havola noto'g'ri yoki modul arxivlangan." />
        </main>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
        <section className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="rounded-lg bg-[#092034] p-6 text-white md:p-8">
            <Badge className="bg-white/10 text-white" variant="neutral">
              {course.level || "Fizika moduli"}
            </Badge>
            <h1 className="mt-4 text-3xl font-semibold md:text-5xl">{course.title}</h1>
            <p className="mt-4 max-w-3xl leading-7 text-white/85">{course.description}</p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Modul holati</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Davomiylik</span>
                  <span className="font-medium">{course.duration || "Belgilanmagan"}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Bo'limlar</span>
                  <span className="font-medium">{course.modules.length}</span>
                </div>
              </div>
              {user?.role === "student" ? (
                <Button
                  className="w-full"
                  disabled={enrollMutation.isPending}
                  onClick={() => enrollMutation.mutate()}
                >
                  {enrollMutation.isPending ? "Yozilmoqda..." : "Modulga yozilish"}
                </Button>
              ) : (
                <Button asChild className="w-full">
                  <Link href="/login">Kirish va yozilish</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 md:grid-cols-4">
          {[
            { icon: BookOpen, title: "Nazariya", value: "qisqa va bosqichli" },
            { icon: FlaskConical, title: "Virtual lab", value: "parametr bilan tajriba" },
            { icon: ClipboardCheck, title: "Mikro-quiz", value: "5-10 daqiqalik nazorat" },
            { icon: Accessibility, title: "Moslashtirish", value: "UDL va qulay interfeys" },
          ].map((item) => (
            <Card key={item.title}>
              <CardHeader>
                <item.icon className="h-5 w-5 text-accent" />
                <CardTitle>{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{item.value}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Modullar, darslar, quizlar va lablar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {course.modules.length ? (
              course.modules.map((moduleItem) => (
                <div className="rounded-lg border border-border p-4" key={moduleItem.id}>
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h2 className="font-semibold">{moduleItem.title}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">{moduleItem.description}</p>
                    </div>
                    <div className="min-w-40">
                      <Progress value={moduleItem.progress} />
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2">
                    {moduleItem.lessons.map((lesson) => (
                      <div className="rounded-md bg-muted px-3 py-2 text-sm" key={lesson.id}>
                        <span className="font-medium">{lesson.title}</span>
                        <span className="ml-2 text-muted-foreground">{lesson.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                embedded
                title="Bo'limlar hali kiritilmagan"
                description="O'qituvchi modul tarkibini to'ldirganda bu yerda ko'rinadi."
              />
            )}
          </CardContent>
        </Card>
      </main>
    </PublicShell>
  );
}
