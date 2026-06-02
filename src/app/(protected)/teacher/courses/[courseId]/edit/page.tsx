import { TeacherCourseForm } from "@/features/teacher/course-form";

export default async function TeacherCourseEditPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  return <TeacherCourseForm courseId={courseId} />;
}
