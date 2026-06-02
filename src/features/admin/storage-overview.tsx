"use client";

import { useQuery } from "@tanstack/react-query";

import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { adminService } from "@/lib/api/services";

export function StorageOverview() {
  const { data } = useQuery({
    queryKey: ["admin-storage"],
    queryFn: () => adminService.getStorage(),
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Saqlash joyi ko'rinishi"
        description="Yuklangan fayllar va ularning hajmlarini kuzatish."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(data ?? []).map((record) => (
          <Card key={record.id}>
            <CardContent className="space-y-4 p-5">
              <div>
                <p className="text-sm text-muted-foreground">{record.label}</p>
                <p className="text-xl font-semibold">{record.value}</p>
              </div>
              <Progress value={record.usagePercent} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
