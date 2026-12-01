"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { teacherService } from "@/lib/api/services";
import { AiCourseCreationModal } from "@/features/teacher/ai-course-creation-modal";

export function TeacherCourseManagement() {
  const queryClient = useQueryClient();
  const [isAiModalOpen, setAiModalOpen] = useState(false);
  const [pendingDeleteCourse, setPendingDeleteCourse] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["teacher-courses"],
    queryFn: () => teacherService.getCourses(),
  });

  const deleteMutation = useMutation({
    mutationFn: (courseId: string) => teacherService.deleteCourse(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      toast.success("Dars to'plami o'chirildi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Darsni o'chirib bo'lmadi");
    },
  });

  if (isLoading && !isAiModalOpen) {
    return <LoadingGrid count={2} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Darslar"
        description="Dars to'plamlarini yarating, tahrirlang va mavzular oqimini boshqaring."
        action={
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setAiModalOpen(true)} variant="outline">
              <Bot className="h-4 w-4" />
              AI bilan yaratish
            </Button>
            <Button>
              <Link className="inline-flex items-center justify-center gap-2" href="/teacher/courses/new">
                <Plus className="h-4 w-4" />
                Qo'lda yaratish
              </Link>
            </Button>
          </div>
        }
      />

      {!data?.length ? (
        <EmptyState
          title="Hozircha darslar mavjud emas"
          description="Birinchi dars to'plamini qo'shing yoki AI bilan ko'p bosqichli kurs yaratish modalidan foydalaning."
        />
      ) : (
        <div className="space-y-3">
          {data.map((course) => (
            <Card key={course.id}>
              <CardContent className="space-y-4 p-5">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold">{course.title}</h3>
                      {course.level ? <Badge variant="neutral">{course.level}</Badge> : null}
                      <Badge variant={course.publishStatus === "published" ? "success" : "warning"}>
                        {course.publishStatus === "published" ? "Faol" : "Qoralama"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{course.description}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span>Davomiylik: {course.duration || "Belgilanmagan"}</span>
                      <span>Yangilangan: {new Date(course.updatedAt).toLocaleDateString("uz-UZ")}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                      <Link href={`/teacher/builder?courseId=${course.id}`}>Mavzular</Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href={`/teacher/courses/${course.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                        Tahrirlash
                      </Link>
                    </Button>
                    <Button
                      disabled={deleteMutation.isPending}
                      onClick={() =>
                        setPendingDeleteCourse({
                          id: course.id,
                          title: course.title,
                        })
                      }
                      variant="danger"
                    >
                      <Trash2 className="h-4 w-4" />
                      O'chirish
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>O'zlashtirish darajasi</span>
                    <span>{course.progress}%</span>
                  </div>
                  <Progress value={course.progress} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AiCourseCreationModal open={isAiModalOpen} onOpenChange={setAiModalOpen} />
      {pendingDeleteCourse ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[2rem] border border-border/70 bg-background p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-sm font-medium text-primary">Tasdiqlash</p>
                <h3 className="text-2xl font-semibold">Dars to'plamini o'chirish</h3>
              </div>
              <Button
                onClick={() => setPendingDeleteCourse(null)}
                size="icon"
                variant="ghost"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              <strong>{pendingDeleteCourse.title}</strong> dars to&apos;plami va unga bog&apos;liq
              mavzular o&apos;chiriladi. Amalni faqat tasdiqlagandan keyin bajariladi.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button onClick={() => setPendingDeleteCourse(null)} variant="outline">
                Bekor qilish
              </Button>
              <Button
                disabled={deleteMutation.isPending}
                onClick={() => {
                  deleteMutation.mutate(pendingDeleteCourse.id);
                  setPendingDeleteCourse(null);
                }}
                variant="danger"
              >
                Ha, o&apos;chirish
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
