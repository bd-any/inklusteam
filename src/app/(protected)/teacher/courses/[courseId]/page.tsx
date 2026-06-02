import { CourseDetail } from "@/features/courses/course-detail";

export default async function TeacherCourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  return <CourseDetail courseId={courseId} role="teacher" />;
}
