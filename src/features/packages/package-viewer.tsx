"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { PackageOpen } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { sharedService } from "@/lib/api/services";
import { formatDate } from "@/lib/utils";

export function PackageViewer({
  packageId,
}: {
  packageId: string;
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["package", packageId],
    queryFn: () => sharedService.getPackage(packageId),
  });

  if (isLoading) {
    return <LoadingGrid count={2} />;
  }

  if (!data) {
    return (
      <EmptyState
        title="Paket topilmadi"
        description="H5P yoki SCORM paketi mavjud emas."
      />
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={data.type.toUpperCase()}
        title={data.title}
        description="H5P yoki SCORM materialini xavfsiz ko'rish oynasida oching."
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden">
          <div className="flex h-[520px] items-center justify-center bg-[linear-gradient(135deg,#0f172a,#153348)] text-secondary-foreground">
            <div className="space-y-4 text-center">
              <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-white/10">
                <PackageOpen className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xl font-semibold">Interaktiv paket ko'rinishi</p>
                <p className="mt-2 max-w-md text-sm text-secondary-foreground/75">
                  Paket alohida himoyalangan oynada ochiladi. Davom etish uchun quyidagi tugmadan foydalaning.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href={data.launchUrl} target="_blank">
                  Paket faylini ochish
                </Link>
              </Button>
            </div>
          </div>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Paket ma'lumotlari</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="rounded-2xl bg-muted/70 p-4">
              <p className="text-muted-foreground">Dars</p>
              <p className="font-semibold">{data.lessonTitle}</p>
            </div>
            <div className="rounded-2xl bg-muted/70 p-4">
              <p className="text-muted-foreground">Versiya</p>
              <p className="font-semibold">{data.version}</p>
            </div>
            <div className="rounded-2xl bg-muted/70 p-4">
              <p className="text-muted-foreground">Yangilangan</p>
              <p className="font-semibold">{formatDate(data.updatedAt)}</p>
            </div>
            <Badge variant={data.status === "active" ? "success" : "warning"}>
              {data.status === "active" ? "Faol" : "Kutilmoqda"}
            </Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
