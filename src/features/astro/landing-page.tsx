"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BookOpen,
  Clock3,
  Microscope,
  Radar,
  UsersRound,
} from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CourseCard } from "@/features/courses/course-card";
import { publicService } from "@/lib/api/services";

const platformBlocks = [
  {
    title: "VirtualLab",
    description: "Kepler qonunlari, Oy fazalari, tutilishlar, yulduz kattaligi va tranzit egri chizig'i.",
    href: "/virtual-lab",
    icon: Microscope,
  },
  {
    title: "AI tavsiyalari",
    description: "Past test natijasi, sust faollik va takroriy xatolar asosida tavsiyalar.",
    href: "/diagnostics",
    icon: Radar,
  },
  {
    title: "Sertifikat",
    description: "Kurs yakuni, PDF hujjat va QR orqali ommaviy tekshirish sahifasi.",
    href: "/certificate",
    icon: BadgeCheck,
  },
];

export function LandingPage() {
  const coursesQuery = useQuery({
    queryKey: ["public-courses-preview"],
    queryFn: () => publicService.getCourses(),
  });
  const previewCourses = coursesQuery.data?.slice(0, 3) ?? [];

  return (
    <PublicShell>
      <main>
        <section className="relative isolate overflow-hidden bg-[#071a33] text-white">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-20 bg-cover bg-center"
            style={{ backgroundImage: "url('/img.webp')" }}
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#071a33]/42" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(7,26,51,.95)_0%,rgba(7,26,51,.78)_48%,rgba(7,26,51,.58)_100%)]" />

          <div className="mx-auto flex min-h-[calc(100svh-68px)] max-w-7xl items-center px-4 py-16 md:px-6 lg:py-24">
            <div className="max-w-3xl space-y-7">
              <Badge className="border-white/15 bg-white/10 text-white" variant="neutral">
                Astronomiya uchun raqamli ta'lim platformasi
              </Badge>
              <div className="space-y-4">
                <h1 className="text-5xl font-semibold leading-tight md:text-7xl">
                  InkluSteam.uz
                </h1>
                <p className="max-w-2xl text-base leading-7 text-white/85 md:text-xl">
                  Astronomiya kurslari, VirtualLab simulyatorlari, AI tavsiyalari,
                  portfolio va sertifikatlarni birlashtirgan zamonaviy
                  akademik platforma.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  className="!bg-white !text-[#071426] shadow-[0_12px_26px_rgba(0,0,0,0.18)] hover:!bg-[#eaf3ff] focus-visible:ring-white focus-visible:ring-offset-[#071a33]"
                  size="lg"
                >
                  <Link href="/courses">
                    Kurslarni ko'rish <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  className="!border-white/40 !bg-white/10 !text-white hover:!border-white/65 hover:!bg-white/20 focus-visible:ring-white focus-visible:ring-offset-[#071a33]"
                  size="lg"
                  variant="outline"
                >
                  <Link href="/login">Tizimga kirish</Link>
                </Button>
              </div>
              <div className="flex flex-wrap gap-3 text-sm text-white/90">
                {["Onlayn kurslar", "Virtual laboratoriyalar", "Sertifikatlar", "AI tavsiyalari"].map((item) => (
                  <span className="rounded-full border border-white/16 bg-white/10 px-4 py-2 backdrop-blur" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl space-y-8 px-4 py-16 md:px-6">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">Kurs katalogi</p>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Astronomiyani izchil o'rganish uchun kurslar
              </h2>
              <p className="text-sm leading-7 text-muted-foreground md:text-base">
                Amaliy mashg'ulotlar va tushunarli darslar orqali bilimlaringizni
                bosqichma-bosqich rivojlantiring.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/courses">Barcha kurslar</Link>
            </Button>
          </div>
          {coursesQuery.isLoading ? (
            <div className="h-72 animate-pulse rounded-lg border border-border bg-card" />
          ) : previewCourses.length === 1 ? (
            <div className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-card">
              <div className="grid lg:grid-cols-[0.72fr_1.28fr]">
                <div className="flex flex-col justify-between gap-8 bg-[#0a1f44] p-6 text-white md:p-8">
                  <div>
                    <Badge className="border border-white/20 bg-white/10 text-white" variant="neutral">
                      Tavsiya etilgan kurs
                    </Badge>
                    <h3 className="mt-5 text-2xl font-semibold leading-tight">
                      O'qishni shu kursdan boshlang
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-white/78">
                      Umumiy astronomiya kursi koinot, Quyosh sistemasi, yulduzlar va galaktikalar haqidagi bilimlarni sodda, tizimli va amaliy tarzda o‘rgatadi.
                    </p>
                  </div>
                </div>
                <div className="p-6 md:p-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">{previewCourses[0].level || "Boshlang'ich"}</Badge>
                    {previewCourses[0].category ? (
                      <Badge variant="neutral">{previewCourses[0].category}</Badge>
                    ) : null}
                  </div>
                  <h3 className="mt-5 text-2xl font-semibold tracking-tight md:text-3xl">
                    {previewCourses[0].title}
                  </h3>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
                    {previewCourses[0].description}
                  </p>
                  <div className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
                    <div className="rounded-lg bg-muted p-3">
                      <BookOpen className="mb-2 h-4 w-4 text-accent" />
                      <p className="text-muted-foreground">Daraja</p>
                      <p className="mt-1 font-semibold">{previewCourses[0].level || "Boshlang'ich"}</p>
                    </div>
                    <div className="rounded-lg bg-muted p-3">
                      <Clock3 className="mb-2 h-4 w-4 text-accent" />
                      <p className="text-muted-foreground">Davomiylik</p>
                      <p className="mt-1 font-semibold">{previewCourses[0].duration || "Belgilanmagan"}</p>
                    </div>
                    <div className="rounded-lg bg-muted p-3">
                      <UsersRound className="mb-2 h-4 w-4 text-accent" />
                      <p className="text-muted-foreground">Talabalar</p>
                      <p className="mt-1 font-semibold">{previewCourses[0].enrolledCount || 0}</p>
                    </div>
                  </div>
                  <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <Button size="lg">
                      <Link className="text-white inline-flex items-center gap-2" href={`/courses/${previewCourses[0].id}`}>
                        Kursni ko'rish <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                      <Link href="/courses">Barcha kurslar</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : previewCourses.length > 1 ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {previewCourses.map((course) => (
                <CourseCard course={course} detailHref={`/courses/${course.id}`} key={course.id} />
              ))}
            </div>
          ) : (
            <Card className="mx-auto max-w-2xl text-center">
              <CardContent className="space-y-4 p-8">
                <BookOpen className="mx-auto h-8 w-8 text-accent" />
                <CardTitle>Kurslar tez orada taqdim etiladi</CardTitle>
                <p className="text-sm leading-7 text-muted-foreground">
                  Yangi astronomiya kurslari e'lon qilinganda ular shu yerda ko'rinadi.
                </p>
              </CardContent>
            </Card>
          )}
        </section>

        <section className="border-y border-border bg-white dark:bg-card">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-14 md:grid-cols-3 md:px-6">
            {platformBlocks.map((block) => (
              <Link
                className="rounded-lg border border-border bg-background p-5 transition hover:border-accent hover:shadow-card"
                href={block.href}
                key={block.title}
              >
                <block.icon className="h-6 w-6 text-accent" />
                <h3 className="mt-4 text-lg font-semibold">{block.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{block.description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-4 px-4 py-14 md:grid-cols-3 md:px-6">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>O'qituvchi, metodist va admin uchun yagona akademik oqim</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {[
                "Kurs va modul yaratish",
                "Quiz va diagnostika",
                "Lab topshiriqlarni tekshirish",
                "Sifat auditi va rubrikalar",
              ].map((item) => (
                <div className="rounded-md border border-border p-4 text-sm font-medium" key={item}>
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <BarChart3 className="h-6 w-6 text-accent" />
              <CardTitle>Yig'ma tahlillar</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                Tadqiqotchi paneli shaxsiy ma'lumotlarsiz, faqat umumlashtirilgan ko'rsatkichlarni qaytaradi.
              </p>
            </CardContent>
          </Card>
        </section>
      </main>
    </PublicShell>
  );
}
