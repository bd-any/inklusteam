"use client";

import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { sharedService } from "@/lib/api/services";
import { CourseCard } from "@/features/courses/course-card";

export function CourseCatalog({
  role = "student",
}: {
  role?: "student" | "teacher" | "admin";
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: () => sharedService.getCourses(),
  });

  if (isLoading) {
    return <LoadingGrid />;
  }

  if (!data?.length) {
    return (
      <EmptyState
        title="Hozircha kurslar mavjud emas"
        description="Kurslar paydo bo'lganda ular shu yerda ko'rinadi."
      />
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Kurslar katalogi"
        description="Barcha kurslar, o'zlashtirish, modul tarkibi va materiallar bir joyda."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.map((course) => (
          <CourseCard
            course={course}
            detailHref={`/${role}/courses/${course.id}`}
            key={course.id}
          />
        ))}
      </div>
    </div>
  );
}
