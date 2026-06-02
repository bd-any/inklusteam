"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Bot } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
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
import { teacherService } from "@/lib/api/services";
import { assignmentSchema, type AssignmentValues } from "@/lib/validators/forms";

export function TeacherAssignments() {
  const queryClient = useQueryClient();
  const coursesQuery = useQuery({
    queryKey: ["teacher-courses"],
    queryFn: () => teacherService.getCourses(),
  });
  const assignmentsQuery = useQuery({
    queryKey: ["teacher-assignments"],
    queryFn: () => teacherService.getAssignments(),
  });

  const form = useForm<AssignmentValues>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      title: "",
      courseId: "",
      dueDate: "",
      description: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: AssignmentValues) => teacherService.createAssignment(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-assignments"] });
      queryClient.invalidateQueries({ queryKey: ["student-assignments"] });
      toast.success("Baholash yaratildi");
      form.reset({
        title: "",
        courseId: "",
        dueDate: "",
        description: "",
      });
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Baholashni yaratib bo'lmadi",
      );
    },
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Testlar"
        description="Baholashlarni kursga biriktiring, muddatlarni boshqaring va AI agent bilan quiz draftlarini tayyorlang."
        action={
          <Button asChild variant="outline">
            <Link href="/teacher/ai-helper">
              <Bot className="h-4 w-4" />
              AI quiz generator
            </Link>
          </Button>
        }
      />

      <div className="rounded-2xl border border-border/70 bg-muted/50 p-4 text-sm text-muted-foreground">
        Joriy backendda test obyektlari assignment endpointlari orqali yuritiladi. Shu sababli
        bu sahifa baholashlarni yaratadi va AI quiz draftlari alohida yordamchi orqali tayyorlanadi.
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Yangi baholash</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
            >
              <div className="space-y-2">
                <Label htmlFor="title">Nomi</Label>
                <Input id="title" {...form.register("title")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="courseId">Dars to'plami</Label>
                <Controller
                  control={form.control}
                  name="courseId"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger id="courseId">
                        <SelectValue placeholder="Darsni tanlang" />
                      </SelectTrigger>
                      <SelectContent>
                        {(coursesQuery.data ?? []).map((course) => (
                          <SelectItem key={course.id} value={course.id}>
                            {course.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dueDate">Yakunlash muddati</Label>
                <Input id="dueDate" type="date" {...form.register("dueDate")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Ko'rsatma</Label>
                <Textarea className="min-h-32" id="description" {...form.register("description")} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button disabled={mutation.isPending} type="submit">
                  {mutation.isPending ? "Saqlanmoqda..." : "Yaratish"}
                </Button>
                <Button asChild type="button" variant="outline">
                  <Link href="/teacher/ai-helper">AI bilan draft tayyorlash</Link>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mavjud baholashlar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {assignmentsQuery.data?.length ? (
              assignmentsQuery.data.map((assignment) => (
                <div className="rounded-2xl border border-border/70 p-4" key={assignment.id}>
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{assignment.title}</p>
                        <Badge variant={assignment.score ? "success" : "warning"}>
                          {assignment.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{assignment.courseTitle}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Maksimal ball: {assignment.maxScore}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                embedded
                title="Hozircha testlar yo'q"
                description="Birinchi baholashni yarating yoki AI draftdan foydalaning."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
