import type { Metadata } from "next";

import { PublicCourseDetailPage } from "@/features/platform/public-course-detail-page";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Kurs",
  description: "Fizika moduli, darslari, mikro-quizlari, moslashtirish qaydlari va virtual laboratoriyalari.",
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
