import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function StudentMicrolearningIndexPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Microlearning"
        title="Micro-darslar"
        description="Micro-darslar kurs tarkibidan ochiladi. Avval kursni yoki darsni tanlang."
      />
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Backendda micro-darslar kurs/dars ierarxiyasidan olinadi. Mavjud micro-darsni ochish uchun kurs sahifasiga o'ting.
          </p>
              <Button asChild>
                <Link href="/student/courses">Kurslarni ochish</Link>
              </Button>
        </CardContent>
      </Card>
    </div>
  );
}
