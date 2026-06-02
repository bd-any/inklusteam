"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, Pencil, Plus, Rocket } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { adminService } from "@/lib/api/services";

export function AdminCoursesOverview() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin-courses"],
    queryFn: () => adminService.getCourses(),
  });

  const publishMutation = useMutation({
    mutationFn: (courseId: string) => adminService.publishCourse(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      toast.success("Kurs nashrga chiqarildi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Kursni nashr qilib bo'lmadi");
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (courseId: string) => adminService.archiveCourse(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      toast.success("Kurs arxivlandi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Kursni arxivlab bo'lmadi");
    },
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Kurslar ko'rinishi"
        description="Platformadagi kurslarni yaratish, tahrirlash va holatini boshqarish."
        action={
          <Button asChild>
            <Link href="/admin/courses/new">
              <Plus className="h-4 w-4" />
              Yangi kurs
            </Link>
          </Button>
        }
      />
      <div className="space-y-3">
        {(data ?? []).map((course) => (
          <Card key={course.id}>
            <CardContent className="space-y-4 p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{course.title}</h3>
                    <Badge variant={course.publishStatus === "published" ? "success" : "warning"}>
                      {course.publishStatus === "published" ? "Faol" : "Qoralama"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{course.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {course.teacherName
                      ? `Mas'ul o'qituvchi: ${course.teacherName}`
                      : "Mas'ul o'qituvchi biriktirilmagan"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline">
                    <Link href={`/admin/courses/${course.id}/edit`}>
                      <Pencil className="h-4 w-4" />
                      Tahrirlash
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    disabled={publishMutation.isPending}
                    onClick={() => publishMutation.mutate(course.id)}
                  >
                    <Rocket className="h-4 w-4" />
                    Nashr qilish
                  </Button>
                  <Button
                    variant="outline"
                    disabled={archiveMutation.isPending}
                    onClick={() => archiveMutation.mutate(course.id)}
                  >
                    <Archive className="h-4 w-4" />
                    Arxivlash
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>O'zlashtirish</span>
                  <span>{course.progress}%</span>
                </div>
                <Progress value={course.progress} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
