import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const sections = [
  "Learner ehtiyoji/profili",
  "Sensor kanal",
  "Qo'llab-quvvatlash darajasi",
  "Akademik-ijtimoiy rivojlanish",
  "Hamkorlikdagi rol",
  "Monitoring indikatorlari",
  "Progress dinamikasi",
  "O'qituvchi/metodist izohlari",
];

export default function StudentPersonalMapPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Personal xarita"
        title="Simulyatsiya qilingan learner profili"
        description="Bu obyekt talaba tomonidan o'quv vaziyatini modellashtirish uchun yaratiladi; real login roli emas."
      />
      <section className="grid gap-4 md:grid-cols-2">
        {sections.map((section) => (
          <Card key={section}>
            <CardHeader>
              <CardTitle>{section}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="min-h-20 rounded-lg border border-dashed border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                Ma'lumot kiritilganda shu yerda ko'rinadi.
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
