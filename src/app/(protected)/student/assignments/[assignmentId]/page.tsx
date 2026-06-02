import { AssignmentDetail } from "@/features/assignments/assignment-detail";

export default async function StudentAssignmentDetailPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = await params;
  return <AssignmentDetail assignmentId={assignmentId} />;
}
