"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { labsService, teacherService } from "@/lib/api/services";

export function TeacherLabTests({ slug }: { slug: string }) {
  const queryClient = useQueryClient();
  const labQuery = useQuery({
    queryKey: ["teacher-lab", slug],
    queryFn: () => labsService.getLab(slug),
  });
  const testsQuery = useQuery({
    queryKey: ["teacher-tests"],
    queryFn: () => teacherService.getTests(),
  });

  const linkMutation = useMutation({
    mutationFn: (testId: string) => labsService.linkTest(slug, testId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-lab", slug] });
      queryClient.invalidateQueries({ queryKey: ["teacher-labs"] });
      toast.success("Test laboratoriyaga ulandi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Testni ulashda xatolik yuz berdi");
    },
  });

  if (labQuery.isLoading || testsQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  const lab = labQuery.data;
  const tests = testsQuery.data ?? [];
  const linkedTest = lab?.linkedTestId ? tests.find((test) => test.id === lab.linkedTestId) : undefined;

  if (!lab) {
    return <EmptyState title="Laboratoriya topilmadi" description="Tanlangan laboratoriya mavjud emas." />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Bog‘langan test"
        title={lab.title}
        description="Laboratoriya yakunlangandan keyin talaba shu testga o‘tadi."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href={`/teacher/labs/${slug}`}>Laboratoriyani ko‘rish</Link>
            </Button>
            <Button asChild>
              <Link href="/teacher/tests">Testlarni tahrirlash</Link>
            </Button>
          </div>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Joriy bog‘lanish</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {linkedTest ? (
            <div className="rounded-lg border p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="font-semibold">{linkedTest.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {linkedTest.description || "Test tavsifi kiritilmagan."}
                  </p>
                </div>
                <Badge variant={linkedTest.isPublished ? "success" : "warning"}>
                  {linkedTest.isPublished ? "Faol" : "Qoralama"}
                </Badge>
              </div>
            </div>
          ) : (
            <EmptyState
              embedded
              title="Test ulanmagan"
              description="Quyidagi ro‘yxatdan mavjud testni tanlang yoki Testlar sahifasida yangi test yarating."
            />
          )}

          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <Select onValueChange={(value) => linkMutation.mutate(value)} value={lab.linkedTestId}>
              <SelectTrigger>
                <SelectValue placeholder="Mavjud testni tanlang" />
              </SelectTrigger>
              <SelectContent>
                {tests.map((test) => (
                  <SelectItem key={test.id} value={test.id}>
                    {test.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button asChild variant="outline">
              <Link href="/teacher/tests">Yangi test yaratish</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
