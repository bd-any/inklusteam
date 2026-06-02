"use client";

import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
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
        eyebrow="Moderator paneli"
        title="Kontent va shikoyatlar nazorati"
        description="Izohlar va kontent moderatsiyasi, tasdiqlash navbati hamda cheklangan foydalanuvchilar."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ValueCard title="Moderatsiya navbati" value={String(query.data?.queueCount ?? 0)} />
        <ValueCard title="Shikoyatlar" value={String(query.data?.complaintsCount ?? 0)} />
        <ValueCard title="Cheklanganlar" value={String(query.data?.restrictedUsersCount ?? 0)} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Tasdiqlash yoki rad etish navbati</CardTitle>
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
        eyebrow="Metodist / ekspert paneli"
        title="Kontent sifati va metodik tasdiqlash"
        description="Sifat auditi, rubrikalarni tasdiqlash, metodik shablonlar va sinov natijalari."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ValueCard title="Sifat auditi" value={String(query.data?.qualityAuditCount ?? 0)} />
        <ValueCard title="Rubrikalar" value={String(query.data?.rubricApprovalCount ?? 0)} />
        <ValueCard title="Shablonlar" value={String(query.data?.methodicalTemplateCount ?? 0)} />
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

export function ResearcherDashboard() {
  const query = useQuery({
    queryKey: ["researcher-dashboard"],
    queryFn: () => roleDashboardService.getResearcherDashboard(),
  });

  if (query.isLoading) return <LoadingGrid />;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Tadqiqotchi paneli"
        title="Faqat yig'ma tahlillar"
        description="Shaxsiy foydalanuvchi ma'lumotlari qaytarilmaydi. CSV/XLSX eksporti tayyorlanmoqda."
        action={<Button variant="outline">Eksport tayyorlanmoqda</Button>}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ValueCard title="Kurslar" value={String(query.data?.coursesCount ?? 0)} />
        <ValueCard title="Ro'yxatdan o'tishlar" value={String(query.data?.enrollmentsCount ?? 0)} />
        <ValueCard title="Test urinishlari" value={String(query.data?.completedAttemptsCount ?? 0)} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>A/B tajriba statistikasi</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-4">
          {[56, 62, 48, 71].map((value, index) => (
            <div className="rounded-lg border border-border p-3" key={index}>
              <Badge variant="primary">Variant {index + 1}</Badge>
              <p className="mt-3 text-2xl font-semibold">{value}%</p>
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
