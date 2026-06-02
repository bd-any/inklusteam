"use client";

import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { roleDashboardService } from "@/lib/api/services";

function ValueCard({ title, value }: { title: string; value: React.ReactNode }) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="truncate">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="break-words text-2xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}

export function ModeratorDashboard() {
  const query = useQuery({
    queryKey: ["moderator-dashboard"],
    queryFn: () => roleDashboardService.getModeratorDashboard(),
  });

  if (query.isLoading) return <LoadingGrid />;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="AI moderator paneli"
        title="AI kontent, prompt va xavfsizlik nazorati"
        description="AI javoblari, tasdiqlash navbati, xavfsizlik filtrlari va foydalanuvchi murojaatlari."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ValueCard title="AI navbati" value={String(query.data?.queueCount ?? 0)} />
        <ValueCard title="Tekshiruvlar" value={String(query.data?.complaintsCount ?? 0)} />
        <ValueCard title="Xavfsizlik filtrlari" value={String(query.data?.restrictedUsersCount ?? 0)} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>AI natijalarini tasdiqlash yoki rad etish</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState embedded title="Navbat bo'sh" description="Moderatsiya elementlari kelganda shu yerda ko'rinadi." />
        </CardContent>
      </Card>
    </div>
  );
}

export function ExpertDashboard() {
  const query = useQuery({
    queryKey: ["expert-dashboard"],
    queryFn: () => roleDashboardService.getExpertDashboard(),
  });
  const recommendations = Array.isArray(query.data?.recommendations)
    ? query.data?.recommendations as string[]
    : [];

  if (query.isLoading) return <LoadingGrid />;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Ekspert paneli"
        title="Ilmiy sifat, rubrika va hisobotlar"
        description="Platforma kontenti, tajriba/test natijalari, AI tavsiyalari va metodik mahsulotlarni ko'rib chiqish."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ValueCard title="Kontent auditi" value={String(query.data?.qualityAuditCount ?? 0)} />
        <ValueCard title="Rubrikalar" value={String(query.data?.rubricApprovalCount ?? 0)} />
        <ValueCard title="Shablonlar" value={String(query.data?.methodicalTemplateCount ?? 0)} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Ekspert tavsiyalari</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recommendations.map((item) => (
            <div className="rounded-lg border border-border p-3 text-sm" key={item}>
              {item}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function MethodologistDashboard() {
  const query = useQuery({
    queryKey: ["methodologist-dashboard"],
    queryFn: () => roleDashboardService.getExpertDashboard(),
  });
  const recommendations = Array.isArray(query.data?.recommendations)
    ? query.data?.recommendations as string[]
    : [];

  if (query.isLoading) return <LoadingGrid />;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Inkluziv metodist paneli"
        title="Learner profillar va moslashtirish tavsiyalari"
        description="Nosologiya resurslari, xavfsizlik, personal xaritalar va moslashtirilgan topshiriqlar bo'yicha metodik izohlar."
        action={<Button variant="outline">Hisobot tayyorlanmoqda</Button>}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ValueCard title="Ko'rib chiqiladigan profillar" value={String(query.data?.qualityAuditCount ?? 0)} />
        <ValueCard title="Rubrika izohlari" value={String(query.data?.rubricApprovalCount ?? 0)} />
        <ValueCard title="Moslashtirish shablonlari" value={String(query.data?.methodicalTemplateCount ?? 0)} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Metodik tavsiyalar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recommendations.map((item) => (
            <div className="rounded-lg border border-border p-3 text-sm" key={item}>
              {item}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function PlaceholderRolePage({ title }: { title: string }) {
  return (
    <Card>
      <CardContent className="p-8">
        <EmptyState
          embedded
          title={title}
          description="Ma'lumot kelganda jadval shu yerda ko'rinadi."
        />
      </CardContent>
    </Card>
  );
}
