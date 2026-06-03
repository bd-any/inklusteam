"use client";

import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { labsService } from "@/lib/api/services";
import { LabWorkspace } from "./lab-workspace";

export function StudentLabDetail({ slug }: { slug: string }) {
  const labQuery = useQuery({
    queryKey: ["student-lab", slug],
    queryFn: () => labsService.getLab(slug),
  });

  if (labQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  if (!labQuery.data) {
    return (
      <EmptyState
        title="Laboratoriya topilmadi"
        description="Tanlangan laboratoriya mavjud emas yoki sizga ko‘rinmaydi."
      />
    );
  }

  return <LabWorkspace lab={labQuery.data} mode="student" />;
}
