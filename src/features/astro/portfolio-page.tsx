"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileText, MessageSquareText, Upload } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { portfolioService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";

export function PortfolioPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const portfolioQuery = useQuery({
    queryKey: ["portfolio-my", user?.id],
    queryFn: () => portfolioService.listMine(),
    enabled: user?.role === "student",
  });
  const uploadMutation = useMutation({
    mutationFn: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      return portfolioService.upload({
        title: String(form.get("title") ?? ""),
        itemType: String(form.get("itemType") ?? "mini_project"),
        description: String(form.get("description") ?? ""),
        tags: String(form.get("tags") ?? ""),
        file,
      });
    },
    onSuccess: () => {
      toast.success("Portfolio elementi yuklandi");
      setFile(null);
      queryClient.invalidateQueries({ queryKey: ["portfolio-my", user?.id] });
    },
  });

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
        <section className="rounded-lg bg-[#0a1f44] p-6 text-white md:p-8">
          <Badge className="bg-white/10 text-white" variant="neutral">
            Portfolio
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold md:text-5xl">
            Laboratoriya va loyiha portfoliolarini jamlash
          </h1>
        </section>

        {user?.role !== "student" ? (
          <Card>
            <CardContent className="p-8">
              <EmptyState
                embedded
                title="Portfolio uchun talaba akkaunti kerak"
                description="Yuklash va shaxsiy ro'yxatni ko'rish uchun tizimga talaba sifatida kiring."
              />
              <div className="mt-5 flex justify-center">
                <Button>
                  <Link href="/login">Kirish</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <section className="grid gap-4 lg:grid-cols-[24rem_1fr]">
            <Card>
              <CardHeader>
                <Upload className="h-5 w-5 text-accent" />
                <CardTitle>Yangi ish yuklash</CardTitle>
              </CardHeader>
              <CardContent>
                <form className="space-y-4" onSubmit={(event) => uploadMutation.mutate(event)}>
                  <Input name="title" placeholder="Ish nomi" required />
                  <select className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm" name="itemType">
                    <option value="lab_report">Lab hisoboti</option>
                    <option value="presentation">Taqdimot</option>
                    <option value="poster">Poster</option>
                    <option value="mini_project">Mini-loyiha</option>
                  </select>
                  <Textarea name="description" placeholder="Qisqa izoh" />
                  <Input name="tags" placeholder="Teglar: Kepler, Fotometriya" />
                  <Input
                    onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                    type="file"
                  />
                  <Button className="w-full" disabled={uploadMutation.isPending} type="submit">
                    {uploadMutation.isPending ? "Yuklanmoqda..." : "Yuklash"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Mening portfoliom</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {portfolioQuery.data?.length ? (
                  portfolioQuery.data.map((item) => (
                    <div className="rounded-lg border border-border p-4" key={String(item._id ?? item.id)}>
                      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div>
                          <p className="font-semibold">{String(item.title ?? "Portfolio elementi")}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {String(item.description ?? "Izoh kiritilmagan")}
                          </p>
                        </div>
                        <Badge variant="primary">{String(item.itemType ?? "portfolio")}</Badge>
                      </div>
                      {item.teacherFeedback ? (
                        <p className="mt-3 rounded-md bg-muted p-3 text-sm">
                          {String(item.teacherFeedback)}
                        </p>
                      ) : null}
                    </div>
                  ))
                ) : (
                  <EmptyState
                    embedded
                    title="Portfolio hali bo'sh"
                    description="Yuklangan ishlar va o'qituvchi fikrlari shu yerda ko'rinadi."
                  />
                )}
              </CardContent>
            </Card>
          </section>
        )}

        <section className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <FileText className="h-5 w-5 text-accent" />
              <CardTitle>PDF eksport</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">PDF eksport imkoniyati tayyorlanmoqda.</p>
            </CardContent>
          </Card>
          <Card className="md:col-span-2">
            <CardHeader>
              <MessageSquareText className="h-5 w-5 text-accent" />
              <CardTitle>O'qituvchi fikri</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                O'qituvchi fikri portfoliodagi aniq ishga biriktiriladi va talaba panelida ko'rinadi.
              </p>
            </CardContent>
          </Card>
        </section>
      </main>
    </PublicShell>
  );
}
