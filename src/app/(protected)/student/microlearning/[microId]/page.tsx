import { MicrolearningPlayer } from "@/features/courses/microlearning-player";

export default async function StudentMicrolearningPage({
  params,
}: {
  params: Promise<{ microId: string }>;
}) {
  const { microId } = await params;
  return <MicrolearningPlayer microId={microId} />;
}
