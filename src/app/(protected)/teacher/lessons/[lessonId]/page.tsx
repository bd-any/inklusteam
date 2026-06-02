import { LessonView } from "@/features/courses/lesson-view";

export default async function TeacherLessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  return <LessonView lessonId={lessonId} role="teacher" />;
}
