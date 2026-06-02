"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Trash2, X } from "lucide-react";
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
import { teacherService } from "@/lib/api/services";
import { groupSchema, type GroupValues } from "@/lib/validators/forms";

export function TeacherGroups() {
  const queryClient = useQueryClient();
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [pendingDeleteGroup, setPendingDeleteGroup] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const groupsQuery = useQuery({
    queryKey: ["teacher-groups"],
    queryFn: () => teacherService.getGroups(),
  });
  const coursesQuery = useQuery({
    queryKey: ["teacher-courses"],
    queryFn: () => teacherService.getCourses(),
  });
  const studentsQuery = useQuery({
    queryKey: ["teacher-student-directory"],
    queryFn: () => teacherService.getStudentDirectory(),
  });

  const selectedGroup = useMemo(
    () => groupsQuery.data?.find((group) => group.id === selectedGroupId) ?? null,
    [groupsQuery.data, selectedGroupId],
  );

  const form = useForm<GroupValues>({
    resolver: zodResolver(groupSchema),
    defaultValues: {
      name: "",
      description: "",
      studentIds: [],
      courseIds: [],
      isActive: true,
    },
  });

  useEffect(() => {
    if (!selectedGroup) {
      form.reset({
        name: "",
        description: "",
        studentIds: [],
        courseIds: [],
        isActive: true,
      });
      return;
    }

    form.reset({
      name: selectedGroup.name,
      description: selectedGroup.description ?? "",
      studentIds: selectedGroup.studentIds ?? [],
      courseIds: selectedGroup.courseIds ?? [],
      isActive: selectedGroup.isActive,
    });
  }, [form, selectedGroup]);

  const saveMutation = useMutation({
    mutationFn: (values: GroupValues) =>
      selectedGroupId
        ? teacherService.updateGroup(selectedGroupId, values)
        : teacherService.createGroup(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-groups"] });
      queryClient.invalidateQueries({ queryKey: ["teacher-dashboard"] });
      toast.success(selectedGroupId ? "Guruh yangilandi" : "Guruh yaratildi");
      if (!selectedGroupId) {
        form.reset({
          name: "",
          description: "",
          studentIds: [],
          courseIds: [],
          isActive: true,
        });
      }
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Guruhni saqlab bo'lmadi");
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ groupId, isActive }: { groupId: string; isActive: boolean }) =>
      teacherService.setGroupStatus(groupId, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-groups"] });
      queryClient.invalidateQueries({ queryKey: ["teacher-dashboard"] });
      toast.success("Guruh holati yangilandi");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (groupId: string) => teacherService.deleteGroup(groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-groups"] });
      queryClient.invalidateQueries({ queryKey: ["teacher-dashboard"] });
      toast.success("Guruh o'chirildi");
      if (selectedGroupId === pendingDeleteGroup?.id) {
        setSelectedGroupId(null);
        form.reset({
          name: "",
          description: "",
          studentIds: [],
          courseIds: [],
          isActive: true,
        });
      }
      setPendingDeleteGroup(null);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Guruhni o'chirib bo'lmadi");
    },
  });

  if (groupsQuery.isLoading || coursesQuery.isLoading || studentsQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  const selectedStudentIds = form.watch("studentIds");
  const selectedCourseIds = form.watch("courseIds");

  return (
    <div className="space-y-4">
      <PageHeader
        title="Guruhlar"
        description="Guruh yarating, talabalarni biriktiring, kurslar tayinlang va holatini boshqaring."
        action={
          <Button
            onClick={() => {
              setSelectedGroupId(null);
              form.reset({
                name: "",
                description: "",
                studentIds: [],
                courseIds: [],
                isActive: true,
              });
            }}
            variant="outline"
          >
            Yangi guruh
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Mavjud guruhlar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {groupsQuery.data?.length ? (
              groupsQuery.data.map((group) => (
                <button
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    selectedGroupId === group.id
                      ? "border-primary bg-primary/5"
                      : "border-border/70 hover:bg-muted/40"
                  }`}
                  key={group.id}
                  onClick={() => setSelectedGroupId(group.id)}
                  type="button"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{group.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {group.studentCount} talaba, {group.courseCount} kurs
                      </p>
                    </div>
                    <Badge variant={group.isActive ? "success" : "warning"}>
                      {group.isActive ? "Faol" : "Bloklangan"}
                    </Badge>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-sm text-muted-foreground">
                    <span>O'rtacha o'zlashtirish: {group.averageProgress ?? 0}%</span>
                    <span>Yakunlangan darslar: {group.completedLessonsCount ?? 0}</span>
                  </div>
                  <div className="mt-3">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        disabled={statusMutation.isPending}
                        onClick={(event) => {
                          event.stopPropagation();
                          statusMutation.mutate({
                            groupId: group.id,
                            isActive: !group.isActive,
                          });
                        }}
                        size="sm"
                        variant="outline"
                      >
                        {group.isActive ? "Bloklash" : "Faollashtirish"}
                      </Button>
                      <Button
                        disabled={deleteMutation.isPending}
                        onClick={(event) => {
                          event.stopPropagation();
                          setPendingDeleteGroup({
                            id: group.id,
                            name: group.name,
                          });
                        }}
                        size="sm"
                        variant="danger"
                      >
                        <Trash2 className="h-4 w-4" />
                        O'chirish
                      </Button>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <EmptyState
                embedded
                title="Guruhlar topilmadi"
                description="Birinchi guruhni yaratish uchun o'ngdagi formadan foydalaning."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{selectedGroupId ? "Guruhni tahrirlash" : "Yangi guruh"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-5"
              onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
            >
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="name">Guruh nomi</Label>
                  <input
                    className="flex h-11 w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm outline-none transition focus-visible:border-primary"
                    id="name"
                    {...form.register("name")}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="description">Izoh</Label>
                  <Textarea id="description" {...form.register("description")} />
                </div>
              </div>

              <SearchableMultiSelect
                emptyText="Mos talabalar topilmadi."
                onChange={(nextValues) => form.setValue("studentIds", nextValues, { shouldDirty: true })}
                options={(studentsQuery.data ?? []).map((student) => ({
                  value: student.id,
                  label: student.fullName,
                  description: student.email,
                  meta: student.phone || undefined,
                }))}
                searchPlaceholder="Talabani qidiring"
                title="Talabalar"
                values={selectedStudentIds}
              />

              <SearchableMultiSelect
                emptyText="Mos kurs topilmadi."
                onChange={(nextValues) => form.setValue("courseIds", nextValues, { shouldDirty: true })}
                options={(coursesQuery.data ?? []).map((course) => ({
                  value: course.id,
                  label: course.title,
                  description: course.description,
                  meta: course.level || undefined,
                }))}
                searchPlaceholder="Kursni qidiring"
                title="Kurslar"
                values={selectedCourseIds}
              />

              <div className="flex flex-wrap gap-2">
                <Button disabled={saveMutation.isPending} type="submit">
                  {saveMutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
                </Button>
                {selectedGroupId ? (
                  <Button
                    onClick={() => {
                      setSelectedGroupId(null);
                      form.reset({
                        name: "",
                        description: "",
                        studentIds: [],
                        courseIds: [],
                        isActive: true,
                      });
                    }}
                    type="button"
                    variant="outline"
                  >
                    Yangi guruhga o'tish
                  </Button>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {pendingDeleteGroup ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[2rem] border border-border/70 bg-background p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-sm font-medium text-primary">Tasdiqlash</p>
                <h3 className="text-2xl font-semibold">Guruhni o'chirish</h3>
              </div>
              <Button
                onClick={() => setPendingDeleteGroup(null)}
                size="icon"
                variant="ghost"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              <strong>{pendingDeleteGroup.name}</strong> guruhi o'chiriladi va unga
              bog'liq talaba-kurs kirishlari xavfsiz tarzda qayta hisoblanadi.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button onClick={() => setPendingDeleteGroup(null)} variant="outline">
                Bekor qilish
              </Button>
              <Button
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(pendingDeleteGroup.id)}
                variant="danger"
              >
                {deleteMutation.isPending ? "O'chirilmoqda..." : "Ha, o'chirish"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
