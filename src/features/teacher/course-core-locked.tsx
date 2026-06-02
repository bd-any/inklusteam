"use client";

import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function TeacherCourseCoreLocked() {
  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="O'qituvchi huquqlari"
        title="Kurs yaratish admin tomonidan boshqariladi"
        description="O'qituvchi kursning asosiy ma'lumotlarini yaratmaydi yoki tahrirlamaydi. Kontent, material va topshiriqlar biriktirilgan kurs ichida boshqariladi."
      />
      <Card>
        <CardContent className="space-y-4 p-5">
          <p className="text-sm leading-6 text-muted-foreground">
            Agar sizga yangi kurs kerak bo&apos;lsa, admin kursni yaratib sizni unga biriktirishi kerak.
            Siz esa dars konstruktori, materiallar, topshiriqlar va AI yordamchi bo&apos;yicha ishlaysiz.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/teacher/courses">Biriktirilgan kurslarga qaytish</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/teacher/builder">Dars konstruktori</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
