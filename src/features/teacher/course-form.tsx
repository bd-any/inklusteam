"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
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
import { adminService, sharedService, teacherService } from "@/lib/api/services";
import { courseSchema, type CourseValues } from "@/lib/validators/forms";

type CourseEditorActor = "teacher" | "admin";

function CourseEditorForm({
  actor,
  courseId,
  basePath,
  readOnly = false,
}: {
  actor: CourseEditorActor;
  courseId?: string;
  basePath: string;
  readOnly?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedTeacherId, setSelectedTeacherId] = useState("");

  const courseQuery = useQuery({
    queryKey: [actor, "course", courseId],
    queryFn: () => sharedService.getCourse(courseId as string),
    enabled: Boolean(courseId),
  });

  const teachersQuery = useQuery({
    queryKey: ["admin-teachers"],
    queryFn: () => adminService.getTeachers(),
    enabled: actor === "admin",
  });

  const form = useForm<CourseValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: "",
      category: "Instructional Design",
      level: "O'rta",
      duration: "4 hafta",
      description: "",
    },
  });

  useEffect(() => {
    if (!courseQuery.data) {
      return;
    }

    form.reset({
      title: courseQuery.data.title,
      category: courseQuery.data.category,
      level: courseQuery.data.level,
      duration: courseQuery.data.duration,
      description: courseQuery.data.description,
    });
    const selectableTeacherIds = new Set((teachersQuery.data ?? []).map((teacher) => teacher.id));
    const assignedTeacherId =
      courseQuery.data.assignedTeachers?.find((teacher) => selectableTeacherIds.has(teacher.id))
        ?.id ??
      courseQuery.data.assignedTeacherIds?.find((teacherId) => selectableTeacherIds.has(teacherId)) ??
      (courseQuery.data.teacherId && selectableTeacherIds.has(courseQuery.data.teacherId)
        ? courseQuery.data.teacherId
        : "");
    setSelectedTeacherId(assignedTeacherId);
  }, [courseQuery.data, form, teachersQuery.data]);

  const mutation = useMutation({
    mutationFn: (values: CourseValues) =>
      actor === "admin"
        ? courseId
          ? adminService.updateCourse(courseId, {
              ...values,
              teacherId: selectedTeacherId || undefined,
              assignedTeacherIds: selectedTeacherId ? [selectedTeacherId] : [],
            })
          : adminService.createCourse({
              ...values,
              teacherId: selectedTeacherId || undefined,
              assignedTeacherIds: selectedTeacherId ? [selectedTeacherId] : [],
            })
        : courseId
          ? teacherService.updateCourse(courseId, values)
          : teacherService.createCourse(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-courses"] });
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      toast.success(courseId ? "Kurs yangilandi" : "Kurs yaratildi");
      router.push(basePath);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Kursni saqlab bo'lmadi");
    },
  });

  if (courseId && courseQuery.isLoading) {
    return <LoadingGrid count={1} />;
  }

  if (courseId && !courseQuery.data) {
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
        eyebrow={actor === "admin" ? "Admin kurs boshqaruvi" : "Qo'lda kurs yaratish"}
        title={
          actor === "admin"
            ? courseId
              ? "Kursni tahrirlash"
              : "Yangi kurs yaratish"
            : courseId
              ? "Dars to'plamini tahrirlash"
              : "Yangi dars to'plami"
        }
        description={
          actor === "admin"
            ? "Kurs meta ma'lumotlari va biriktirilgan o'qituvchini siyosatiga mos boshqaring."
            : "Bu forma AI generatsiyasiz ishlaydi. Qo'lda yaratish to'g'ridan-to'g'ri kurs endpointi orqali saqlanadi."
        }
      />
      <Card>
        <CardHeader>
          <CardTitle>
            {actor === "admin" ? "Kurs konfiguratsiyasi" : "Dars konfiguratsiyasi"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
            {readOnly ? (
              <div className="flex items-start gap-3 rounded-lg border border-sky-500/30 bg-sky-500/10 p-4 text-sm text-sky-900 dark:text-sky-200">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-1">
                  <p className="font-semibold">Kursning asosiy ma&apos;lumotlari adminga tegishli</p>
                  <p>
                    O&apos;qituvchi bu yerda faqat ko&apos;rishi mumkin. Materiallar, lesson builder va
                    assignments biriktirilgan kurs ichida boshqariladi.
                  </p>
                </div>
              </div>
            ) : null}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="title">Kurs nomi</Label>
                <Input id="title" disabled={readOnly} {...form.register("title")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Kategoriya</Label>
                <Input id="category" disabled={readOnly} {...form.register("category")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="level">Daraja</Label>
                <Controller
                  control={form.control}
                  name="level"
                  render={({ field }) => (
                    <Select disabled={readOnly} onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger id="level">
                        <SelectValue placeholder="Darajani tanlang" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Boshlang'ich">Boshlang'ich</SelectItem>
                        <SelectItem value="O'rta">O'rta</SelectItem>
                        <SelectItem value="Yuqori">Yuqori</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Davomiylik</Label>
                <Input id="duration" disabled={readOnly} {...form.register("duration")} />
              </div>
              {actor === "admin" ? (
                <div className="space-y-2">
                  <Label htmlFor="teacherId">Mas&apos;ul o&apos;qituvchi</Label>
                  <Select
                    disabled={readOnly || teachersQuery.isLoading}
                    onValueChange={setSelectedTeacherId}
                    value={selectedTeacherId}
                  >
                    <SelectTrigger id="teacherId">
                      <SelectValue placeholder="O'qituvchini tanlang" />
                    </SelectTrigger>
                    <SelectContent>
                      {teachersQuery.data?.map((teacher) => (
                        <SelectItem key={teacher.id} value={teacher.id}>
                          {teacher.fullName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Tavsif</Label>
                <Textarea id="description" disabled={readOnly} {...form.register("description")} />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {!readOnly ? (
                <Button disabled={mutation.isPending} type="submit">
                  {mutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
                </Button>
              ) : null}
              <Button onClick={() => router.push(basePath)} type="button" variant="outline">
                {readOnly ? "Orqaga" : "Bekor qilish"}
              </Button>
              {readOnly ? (
                <>
                  <Button asChild variant="outline">
                    <Link href="/teacher/builder">Dars konstruktoriga o'tish</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/teacher/materials/upload">Material yuklash</Link>
                  </Button>
                </>
              ) : actor === "teacher" ? (
                <Button asChild variant="outline">
                  <Link href="/teacher/courses">AI bilan yaratish</Link>
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function TeacherCourseForm({ courseId }: { courseId?: string }) {
  return (
    <CourseEditorForm
      actor="teacher"
      courseId={courseId}
      basePath="/teacher/courses"
    />
  );
}

export function AdminCourseForm({ courseId }: { courseId?: string }) {
  return (
    <CourseEditorForm actor="admin" courseId={courseId} basePath="/admin/courses" />
  );
}
