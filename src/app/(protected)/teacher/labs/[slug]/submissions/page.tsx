import { TeacherLabSubmissions } from "@/features/labs/teacher-lab-submissions";

export default async function TeacherLabSubmissionsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <TeacherLabSubmissions slug={slug} />;
}
