"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { UploadCloud } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { sharedService, teacherService } from "@/lib/api/services";
import { materialSchema, type MaterialValues } from "@/lib/validators/forms";

const MAX_UPLOAD_SIZE_BYTES = 900 * 1024 * 1024;

function formatFileSize(size: number) {
  if (size >= 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  return `${Math.max(1, Math.round(size / 1024))} KB`;
}

function getUploadErrorMessage(error: unknown) {
  if (!(error instanceof Error)) {
    return "Material yuklab bo'lmadi";
  }

  if (error.message.includes("413")) {
    return "Fayl hajmi server limitidan oshdi. 900 MB gacha bo'lgan videoni yuklang.";
  }

  return error.message;
}

export function TeacherMaterialUpload() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  const coursesQuery = useQuery({
    queryKey: ["teacher-courses"],
    queryFn: () => teacherService.getCourses(),
  });

  const form = useForm<MaterialValues>({
    resolver: zodResolver(materialSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "pdf",
      courseId: searchParams.get("courseId") ?? "",
      lessonId: searchParams.get("lessonId") ?? "",
      moduleId: searchParams.get("moduleId") ?? "",
    },
  });
  const selectedCourseId = form.watch("courseId");
  const selectedModuleId = form.watch("moduleId");
  const courseDetailQuery = useQuery({
    queryKey: ["course-detail", selectedCourseId],
    queryFn: () => sharedService.getCourse(selectedCourseId),
    enabled: Boolean(selectedCourseId),
  });
  const selectedCourse = courseDetailQuery.data;

  const courseLessons = useMemo(
    () =>
      selectedCourse?.modules.flatMap((module) =>
        module.lessons.map((lesson) => ({
          ...lesson,
          moduleId: module.id,
          moduleTitle: module.title,
        })),
      ) ?? [],
    [selectedCourse],
  );
  const courseModules = selectedCourse?.modules ?? [];

  const mutation = useMutation({
    mutationFn: (values: MaterialValues) => {
      if (!file) {
        throw new Error("Fayl tanlanmagan");
      }

      return teacherService.uploadMaterial(values, file, {
        onProgress: (percent) => {
          setUploadProgress(percent);
        },
      });
    },
    onError: (error) => {
      toast.error(getUploadErrorMessage(error));
      setUploadProgress(0);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["materials"] });
      form.reset({
        title: "",
        description: "",
        type: "pdf",
        courseId: "",
        lessonId: "",
        moduleId: "",
      });
      setFile(null);
      setUploadProgress(100);
      toast.success("Material yuklandi");
    },
  });

  function handleFile(nextFile: File | null) {
    if (!nextFile) {
      return;
    }

    if (nextFile.size > MAX_UPLOAD_SIZE_BYTES) {
      toast.error("Fayl hajmi 900 MB dan oshmasligi kerak");
      return;
    }

    setFile(nextFile);
    setUploadProgress(0);
  }

  async function onSubmit(values: MaterialValues) {
    if (!file) {
      toast.error("Yuklash uchun fayl tanlang");
      return;
    }

    if (!values.lessonId && !values.moduleId) {
      toast.error("Materialni darsga biriktiring");
      return;
    }

    try {
      setUploadProgress(1);
      await mutation.mutateAsync(values);
    } catch {
      return;
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Material yuklash"
        description="Faylni tanlang, ma'lumotlarini kiriting va uni mavzu yoki darsga biriktiring."
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(20rem,0.9fr)_minmax(28rem,1.1fr)]">
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border/70 bg-muted/25">
            <CardTitle>Faylni yuklash</CardTitle>
            <p className="text-sm text-muted-foreground">
              Bir faylni tanlang yoki belgilangan maydonga olib keling.
            </p>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div
              className={`rounded-lg border-2 border-dashed px-5 py-10 text-center transition-colors ${
                dragActive ? "border-primary bg-primary/5" : "border-border bg-muted/40"
              }`}
              onDragEnter={() => setDragActive(true)}
              onDragLeave={() => setDragActive(false)}
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDragActive(false);
                handleFile(event.dataTransfer.files?.[0] ?? null);
              }}
            >
              <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-primary/10 text-primary">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="text-lg font-semibold">Faylni shu yerga tashlang</p>
              <p className="mt-2 text-sm text-muted-foreground">
                PDF, hujjat, audio, video, H5P yoki SCORM fayllari qabul qilinadi.
                Maksimal hajm 900 MB.
              </p>
              <Input
                accept=".mp4,.webm,.mov,.m4v,.avi,.mkv,.mp3,.wav,.ogg,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.gif,.webp,.zip,.txt,.h5p,.json"
                className="mt-4"
                onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
                type="file"
              />
            </div>
            {file ? (
              <div className="space-y-3 rounded-lg border border-border/70 bg-muted/40 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                  <Badge variant={mutation.isPending ? "primary" : "success"}>
                    {mutation.isPending ? "Yuklanmoqda" : "Tayyor"}
                  </Badge>
                </div>
                <Progress value={uploadProgress} />
              </div>
            ) : null}
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border/70 bg-muted/25">
            <CardTitle>Material ma'lumotlari</CardTitle>
            <p className="text-sm text-muted-foreground">
              Sarlavha va biriktirish joyi talabalar uchun tushunarli bo'lsin.
            </p>
          </CardHeader>
          <CardContent className="p-5">
            <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-2">
                <Label htmlFor="title">Sarlavha</Label>
                <Input id="title" {...form.register("title")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Tavsif</Label>
                <Textarea id="description" {...form.register("description")} />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="type">Material turi</Label>
                  <Controller
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger id="type">
                          <SelectValue placeholder="Material turini tanlang" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pdf">PDF</SelectItem>
                          <SelectItem value="doc">Hujjat</SelectItem>
                          <SelectItem value="image">Rasm</SelectItem>
                          <SelectItem value="video">Video</SelectItem>
                          <SelectItem value="audio">Audio</SelectItem>
                          <SelectItem value="archive">Arxiv</SelectItem>
                          <SelectItem value="h5p">H5P</SelectItem>
                          <SelectItem value="scorm">SCORM</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="courseId">Kurs</Label>
                  <Controller
                    control={form.control}
                    name="courseId"
                    render={({ field }) => (
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          form.setValue("lessonId", "");
                          form.setValue("moduleId", "");
                        }}
                        value={field.value}
                      >
                        <SelectTrigger id="courseId">
                          <SelectValue placeholder="Kursni tanlang" />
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
              </div>
              <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="moduleId">Mavzu</Label>
                <Controller
                  control={form.control}
                  name="moduleId"
                  render={({ field }) => (
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        const lessonStillValid = courseLessons.some(
                          (lesson) => lesson.id === form.getValues("lessonId") && lesson.moduleId === value,
                        );
                        if (!lessonStillValid) {
                          form.setValue("lessonId", "");
                        }
                      }}
                      value={field.value}
                    >
                      <SelectTrigger id="moduleId">
                        <SelectValue placeholder="Mavzuni tanlang" />
                      </SelectTrigger>
                      <SelectContent>
                        {courseModules.map((module) => (
                          <SelectItem key={module.id} value={module.id}>
                            {module.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lessonId">Dars</Label>
                <Controller
                  control={form.control}
                  name="lessonId"
                  render={({ field }) => (
                    <Select
                      onValueChange={(value) => {
                        const nextLesson = courseLessons.find((lesson) => lesson.id === value);
                        field.onChange(value);
                        form.setValue("moduleId", nextLesson?.moduleId ?? "");
                      }}
                      value={field.value}
                    >
                      <SelectTrigger id="lessonId">
                        <SelectValue placeholder="Ixtiyoriy darsni tanlang" />
                      </SelectTrigger>
                      <SelectContent>
                        {courseLessons
                          .filter((lesson) => !selectedModuleId || lesson.moduleId === selectedModuleId)
                          .map((lesson) => (
                          <SelectItem key={lesson.id} value={lesson.id}>
                            {lesson.moduleTitle}: {lesson.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <p className="text-xs text-muted-foreground">
                  Dars tanlanmasa, material mavzu darajasida biriktiriladi.
                </p>
              </div>
              </div>
              <Button className="w-full sm:w-auto" disabled={mutation.isPending} type="submit">
                Materialni yuklash
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
