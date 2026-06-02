import { StudentTestDetail } from "@/features/tests/student-test-detail";

export default async function StudentTestDetailPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = await params;
  return <StudentTestDetail testId={assignmentId} />;
}
