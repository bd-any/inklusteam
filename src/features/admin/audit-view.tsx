"use client";

import { useQuery } from "@tanstack/react-query";

import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminService } from "@/lib/api/services";
import { formatDate } from "@/lib/utils";

export function AuditView() {
  const { data } = useQuery({
    queryKey: ["admin-audit"],
    queryFn: () => adminService.getAudit(),
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Audit va faoliyat"
        description="Platformadagi muhim harakatlar jurnal ko'rinishida."
      />
      <Card>
        <CardHeader>
          <CardTitle>Audit jurnali</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(data ?? []).map((event) => (
            <div className="rounded-2xl border border-border/70 p-4" key={event.id}>
              <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="font-semibold">
                    {event.actor} - {event.action}
                  </p>
                  <p className="text-sm text-muted-foreground">{event.target}</p>
                </div>
                <div className="text-sm text-muted-foreground">
                  {formatDate(event.timestamp)} | {event.status}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
