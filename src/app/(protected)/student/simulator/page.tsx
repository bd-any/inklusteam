import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function StudentSimulatorIndexPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Simulyator"
        title="Tarmoqlanuvchi simulyator"
        description="Ssenariyni ishga tushirish serverda nashr qilingan ssenariy identifikatoriga bog'liq."
      />
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Hozircha nashr qilingan ssenariy tanlovi kurs orqali ochiladi. Administrator yoki o'qituvchi ssenariy tayyorlagandan so'ng shu yerda ko'rinadi.
          </p>
          <Button asChild variant="outline">
            <Link href="/student/courses">Kurslar orqali ochish</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
