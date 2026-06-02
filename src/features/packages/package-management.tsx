"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { teacherService } from "@/lib/api/services";
import { formatDate } from "@/lib/utils";

export function PackageManagement() {
  const { data } = useQuery({
    queryKey: ["teacher-packages"],
    queryFn: () => teacherService.getPackages(),
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="H5P / SCORM paketlari"
        description="Ichki ko'rish sahifalari bilan ishlaydigan paketlar boshqaruvi."
      />
      <div className="space-y-3">
        {(data ?? []).map((item) => (
          <Card key={item.id}>
            <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{item.title}</h3>
                  <Badge variant="primary">{item.type.toUpperCase()}</Badge>
                  <Badge variant={item.status === "active" ? "success" : "warning"}>
                    {item.status === "active" ? "Faol" : "Kutilmoqda"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{item.lessonTitle}</p>
                <p className="text-sm text-muted-foreground">
                  {item.version} | {formatDate(item.updatedAt)}
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href={`/teacher/packages/${item.id}`}>Paketni ko'rish</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
