import { TeacherLabTests } from "@/features/labs/teacher-lab-tests";

export default async function TeacherLabTestsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <TeacherLabTests slug={slug} />;
}
