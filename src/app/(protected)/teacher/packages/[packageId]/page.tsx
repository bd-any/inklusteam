import { PackageViewer } from "@/features/packages/package-viewer";

export default async function TeacherPackageDetailPage({
  params,
}: {
  params: Promise<{ packageId: string }>;
}) {
  const { packageId } = await params;
  return <PackageViewer packageId={packageId} />;
}
