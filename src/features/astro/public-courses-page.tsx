"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { publicService } from "@/lib/api/services";

export function PublicCoursesPage() {
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("all");
  const coursesQuery = useQuery({
    queryKey: ["public-courses"],
    queryFn: () => publicService.getCourses(),
  });
  const levels = useMemo(
    () => Array.from(new Set((coursesQuery.data ?? []).map((course) => course.level).filter(Boolean))),
    [coursesQuery.data],
  );
  const courses = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return (coursesQuery.data ?? []).filter((course) => {
      const matchesSearch =
        !normalizedSearch ||
        [course.title, course.description, course.category, ...course.tags]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesLevel = level === "all" || course.level === level;
      return matchesSearch && matchesLevel;
    });
  }, [coursesQuery.data, level, search]);

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
        <section className="rounded-lg bg-[#0a1f44] px-5 py-8 text-white md:px-8">
          <p className="text-sm font-semibold uppercase text-white/80">Kurslar</p>
          <h1 className="mt-2 max-w-3xl text-3xl font-semibold md:text-5xl">
            Astronomiya kurslari katalogi
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/80 md:text-base">
            Mavzular, modullar, mikrodarslar, quizlar va laboratoriyalar bilan tuzilgan
            kurslarni qidiring va ro'yxatdan o'tgach o'qishni boshlang.
          </p>
        </section>

        <section className="grid gap-3 rounded-lg border border-border bg-card p-4 md:grid-cols-[1fr_auto]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Kurs, modul yoki mavzu bo'yicha qidirish"
              value={search}
            />
          </label>
          <select
            className="h-10 rounded-md border border-input bg-card px-3 text-sm"
            onChange={(event) => setLevel(event.target.value)}
            value={level}
          >
            <option value="all">Barcha darajalar</option>
            {levels.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </section>

        {coursesQuery.isLoading ? (
          <LoadingGrid count={6} />
        ) : courses.length ? (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => (
              <Card key={course.id}>
                <div className={`h-24 rounded-t-lg bg-gradient-to-r ${course.coverTone}`} />
                <CardHeader>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="primary">{course.level || "Daraja belgilanmagan"}</Badge>
                    {course.duration ? <Badge variant="neutral">{course.duration}</Badge> : null}
                  </div>
                  <CardTitle>{course.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-6 text-muted-foreground">{course.description}</p>
                  <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                    <span>Modullar: {course.modules.length}</span>
                    <span>O'zlashtirish: {course.progress}%</span>
                  </div>
                  <Button asChild className="w-full">
                    <Link href={`/courses/${course.id}`}>Batafsil</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </section>
        ) : (
          <EmptyState
            title="Kurs topilmadi"
            description="Qidiruv shartlarini o'zgartiring yoki keyinroq qayta tekshiring."
          />
        )}
      </main>
    </PublicShell>
  );
}
