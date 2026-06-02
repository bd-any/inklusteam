import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent } from "@/components/ui/card";

export default function StudentPortfolioPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Portfolio"
        title="Laboratoriya, metodik loyiha va refleksiyalar"
        description="Virtual lab natijalari, personal xaritalar, topshiriqlar, AI feedback tarixi va o'qituvchi/ekspert izohlari jamlanadi."
      />
      <Card>
        <CardContent className="p-8">
          <EmptyState
            embedded
            title="Portfolio elementi hali yo'q"
            description="Laboratoriya yoki topshiriq topshirilganda portfolio yozuvlari shu yerda paydo bo'ladi."
          />
        </CardContent>
      </Card>
    </div>
  );
}
