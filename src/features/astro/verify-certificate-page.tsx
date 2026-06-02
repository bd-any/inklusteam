"use client";

import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, ShieldAlert } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { publicService } from "@/lib/api/services";

export function VerifyCertificatePage({ code }: { code: string }) {
  const verifyQuery = useQuery({
    queryKey: ["verify-certificate", code],
    queryFn: () => publicService.verifyCertificate(code),
  });
  const result = verifyQuery.data;

  return (
    <PublicShell>
      <main className="mx-auto max-w-3xl px-4 py-14 md:px-6">
        <Card>
          <CardHeader>
            {result?.valid ? (
              <BadgeCheck className="h-8 w-8 text-success" />
            ) : (
              <ShieldAlert className="h-8 w-8 text-danger" />
            )}
            <CardTitle>Sertifikat tekshiruvi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Badge variant={result?.valid ? "success" : "danger"}>
              {verifyQuery.isLoading ? "Tekshirilmoqda" : result?.valid ? "Haqiqiy" : "Topilmadi yoki bekor qilingan"}
            </Badge>
            <div className="grid gap-3 rounded-lg border border-border p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Kod</span>
                <span className="font-medium">{code}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Kurs</span>
                <span className="font-medium">{result?.course?.title ?? "-"}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Talaba</span>
                <span className="font-medium">{result?.student?.fullName ?? "-"}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Yakuniy ball</span>
                <span className="font-medium">
                  {typeof result?.finalScore === "number" ? `${result.finalScore}%` : "-"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </PublicShell>
  );
}
