import type { Metadata } from "next";

import { PublicCourseDetailPage } from "@/features/astro/public-course-detail-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Kurs",
  description: "Astronomiya kursi modullari, darslari, quizlari va laboratoriyalari.",
  path: "/courses",
});

export default async function CourseDetailRoute({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  return <PublicCourseDetailPage courseId={courseId} />;
}
