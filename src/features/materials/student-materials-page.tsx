"use client";

import { useQuery } from "@tanstack/react-query";

import { PageHeader } from "@/components/shared/page-header";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { sharedService } from "@/lib/api/services";
import { MaterialLibrary } from "@/features/materials/material-library";
import { useAuth } from "@/lib/providers/auth-provider";

export function StudentMaterialsPage() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["materials", user?.id],
    queryFn: () => sharedService.getMaterials(),
    enabled: Boolean(user?.id),
  });

  if (isLoading) {
    return <LoadingGrid count={2} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Material kutubxonasi"
        description="Fayl ma'lumotlari, xavfsiz ko'rish va yuklab olish imkoniyatiga ega barcha materiallar."
      />
      <MaterialLibrary materials={data ?? []} />
    </div>
  );
}
