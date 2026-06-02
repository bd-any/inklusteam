import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminModerationPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Admin"
        title="Kontent va AI xavfsizligi"
        description="Moderatsiya, shikoyatlar va AI xavfsizlik nazorati administrator tomonidan boshqariladi."
      />
      <Card>
        <CardHeader>
          <CardTitle>Moderatsiya navbati</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            embedded
            title="Navbat bo'sh"
            description="Tekshirish kerak bo'lgan kontent yoki murojaatlar shu yerda ko'rinadi."
          />
        </CardContent>
      </Card>
    </div>
  );
}
