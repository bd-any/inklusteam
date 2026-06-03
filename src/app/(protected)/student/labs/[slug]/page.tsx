import { StudentLabDetail } from "@/features/labs/student-lab-detail";

export default async function StudentLabDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <StudentLabDetail slug={slug} />;
}
