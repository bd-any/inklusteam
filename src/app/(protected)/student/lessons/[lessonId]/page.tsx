import { LessonView } from "@/features/courses/lesson-view";

export default async function StudentLessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  return <LessonView lessonId={lessonId} role="student" />;
}
