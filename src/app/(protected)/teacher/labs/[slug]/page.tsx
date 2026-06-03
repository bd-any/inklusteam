import { TeacherLabDetail } from "@/features/labs/teacher-lab-detail";

export default async function TeacherLabDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <TeacherLabDetail slug={slug} />;
}
