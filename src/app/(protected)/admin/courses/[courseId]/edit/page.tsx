import { AdminCourseForm } from "@/features/teacher/course-form";

export default async function AdminCourseEditPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  return <AdminCourseForm courseId={courseId} />;
}
