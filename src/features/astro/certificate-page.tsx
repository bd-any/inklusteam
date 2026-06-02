"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, FileText, QrCode } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { certificatesService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";

export function CertificatePage() {
  const { user } = useAuth();
  const certificatesQuery = useQuery({
    queryKey: ["certificates-my", user?.id],
    queryFn: () => certificatesService.listMine(),
    enabled: user?.role === "student",
  });

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
        <section className="rounded-lg bg-[#0a1f44] p-6 text-white md:p-8">
          <Badge className="bg-white/10 text-white" variant="neutral">
            Sertifikat
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold md:text-5xl">
            Kurs yakunini tasdiqlash
          </h1>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <BadgeCheck className="h-5 w-5 text-accent" />
              <CardTitle>Kurs yakuni</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">O'qituvchi yoki admin yakuniy sertifikat yaratadi.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <FileText className="h-5 w-5 text-accent" />
              <CardTitle>PDF sertifikat</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">PDF hujjat yaratish imkoniyati tayyorlanmoqda.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <QrCode className="h-5 w-5 text-accent" />
              <CardTitle>QR tekshiruv</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Har bir kod alohida sahifasda tekshiriladi.</p>
            </CardContent>
          </Card>
        </section>

        {user?.role !== "student" ? (
          <Card>
            <CardContent className="p-8">
              <EmptyState
                embedded
                title="Sertifikatlar uchun talaba akkaunti kerak"
                description="Shaxsiy sertifikatlaringizni ko'rish uchun tizimga kiring."
              />
              <div className="mt-5 flex justify-center">
                <Button>
                  <Link href="/login">Kirish</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Mening sertifikatlarim</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {certificatesQuery.data?.length ? (
                certificatesQuery.data.map((certificate) => (
                  <div className="rounded-lg border border-border p-4" key={String(certificate._id ?? certificate.id)}>
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="font-semibold">{String(certificate.code ?? "Sertifikat")}</p>
                        <p className="text-sm text-muted-foreground">
                          Status: {String(certificate.status ?? "active")}
                        </p>
                      </div>
                      <Button asChild variant="outline">
                        <Link href={`/verify/${String(certificate.code ?? "")}`}>Tekshirish</Link>
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  embedded
                  title="Sertifikat hali mavjud emas"
                  description="Kurs tugatilgach va o'qituvchi tasdiqlagach sertifikat shu yerda ko'rinadi."
                />
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </PublicShell>
  );
}
