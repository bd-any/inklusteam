"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Pin } from "lucide-react";
import { toast } from "sonner";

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
import { useAuth } from "@/lib/providers/auth-provider";
import { sharedService, studentService } from "@/lib/api/services";
import { noteSchema, type NoteValues } from "@/lib/validators/forms";

export function NotebookBoard() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");

  const userId = user?.id ?? "anonymous";

  const notesQuery = useQuery({
    queryKey: ["notes", userId],
    queryFn: () => studentService.getNotes(),
    enabled: Boolean(user?.id),
  });

  const coursesQuery = useQuery({
    queryKey: ["courses"],
    queryFn: () => sharedService.getCourses(),
  });

  const form = useForm<NoteValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: "",
      body: "",
      courseId: "",
      lessonId: "",
    },
  });

  const saveMutation = useMutation({
    mutationFn: (values: NoteValues) => studentService.saveNote(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes", userId] });
      form.reset({ title: "", body: "", courseId: "", lessonId: "" });
      toast.success("Eslatma saqlandi");
    },
  });

  const pinMutation = useMutation({
    mutationFn: (noteId: string) => studentService.toggleNotePin(noteId),
    onMutate: async (noteId) => {
      await queryClient.cancelQueries({ queryKey: ["notes", userId] });
      const previous = queryClient.getQueryData<typeof notesQuery.data>(["notes", userId]);
      queryClient.setQueryData(["notes", userId], (current: typeof notesQuery.data) =>
        current?.map((note) =>
          note.id === noteId ? { ...note, pinned: !note.pinned } : note,
        ),
      );
      return { previous };
    },
    onError: (_error, _noteId, context) => {
      queryClient.setQueryData(["notes", userId], context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notes", userId] });
    },
  });

  const filteredNotes = useMemo(
    () =>
      (notesQuery.data ?? []).filter((note) => {
        const bySearch =
          note.title.toLowerCase().includes(search.toLowerCase()) ||
          note.body.toLowerCase().includes(search.toLowerCase());
        const byCourse = courseFilter === "all" || note.courseId === courseFilter;
        return bySearch && byCourse;
      }),
    [courseFilter, notesQuery.data, search],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Eslatmalar"
        title="Raqamli daftar"
        description="Kurs va dars bo'yicha eslatmalarni qidiring, belgilang va tez saqlang."
      />
      <div className="grid gap-4 xl:grid-cols-[0.92fr_1.08fr]">
        <Card>
          <CardHeader>
            <CardTitle>Yangi eslatma</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}>
              <div className="space-y-2">
                <Label htmlFor="courseId">Kurs</Label>
                <Controller
                  control={form.control}
                  name="courseId"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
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
              <div className="space-y-2">
                <Label htmlFor="title">Sarlavha</Label>
                <Input id="title" {...form.register("title")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="body">Mazmun</Label>
                <Textarea id="body" {...form.register("body")} />
              </div>
              <Button disabled={saveMutation.isPending} type="submit">
                Saqlash
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Saqlangan eslatmalar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 md:grid-cols-[1fr_220px]">
              <Input
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Eslatma qidirish..."
                value={search}
              />
              <Select onValueChange={setCourseFilter} value={courseFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Kurs bo'yicha filtr" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Barcha kurslar</SelectItem>
                  {(coursesQuery.data ?? []).map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              {filteredNotes.map((note) => (
                <div className="rounded-2xl border border-border/70 p-4" key={note.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{note.title}</p>
                        {note.pinned ? (
                          <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                            Belgilangan
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">{note.body}</p>
                    </div>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => pinMutation.mutate(note.id)}
                    >
                      <Pin className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
