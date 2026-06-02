"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Accessibility,
  ArrowRight,
  BarChart3,
  Bot,
  FlaskConical,
  FolderKanban,
  ShieldCheck,
} from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { platformService, publicService } from "@/lib/api/services";

const benefitBlocks = [
  {
    title: "Virtual fizika laboratoriyasi",
    description: "Om qonuni, linza optik kuchi, quyosh batareyasi va radiatsiya dozasi virtual tahlili.",
    href: "/virtual-lab",
    icon: FlaskConical,
  },
  {
    title: "AI yordamchi",
    description: "Test, keys, UDL variant, lab yo'riqnomasi, rubrika va refleksiya savollarini draft qiladi.",
    href: "/login",
    icon: Bot,
  },
  {
    title: "Inklyuziv moslashtirish",
    description: "Ko'rish, eshitish, motor, nutq, kognitiv va sensor ehtiyojlar uchun mos rejimlar.",
    href: "/resources",
    icon: Accessibility,
  },
  {
    title: "Monitoring va portfolio",
    description: "5-10 daqiqalik segmentlar, personal xarita, kompetensiya xaritasi va hisobotlar.",
    href: "/login",
    icon: BarChart3,
  },
];

export function LandingPage() {
  const coursesQuery = useQuery({
    queryKey: ["public-courses-preview"],
    queryFn: () => publicService.getCourses(),
  });
  const topicsQuery = useQuery({
    queryKey: ["platform-physics-topics-preview"],
    queryFn: () => platformService.getPhysicsTopics(),
  });
  const previewCourses = coursesQuery.data?.slice(0, 3) ?? [];
  const previewTopics = topicsQuery.data?.slice(0, 6) ?? [];

  return (
    <PublicShell>
      <main>
        <section className="relative isolate overflow-hidden bg-[#071722] text-white">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-20 bg-cover bg-center"
            style={{ backgroundImage: "url('/inklusteam-physics-hero.png')" }}
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#071722]/20" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(7,23,34,.98)_0%,rgba(7,23,34,.84)_42%,rgba(7,23,34,.24)_100%)]" />

          <div className="mx-auto flex min-h-[calc(100svh-112px)] max-w-7xl items-center px-4 py-14 md:px-6 lg:py-20">
            <div className="max-w-3xl space-y-7">
              <Badge className="border-white/15 bg-white/10 text-white" variant="neutral">
                Inklyuziv STEAM fizika platformasi
              </Badge>
              <div className="space-y-4">
                <h1 className="text-5xl font-semibold leading-tight md:text-7xl">
                  InkluSteam.uz
                </h1>
                <p className="max-w-2xl text-base leading-7 text-white/86 md:text-xl">
                  Fizika modullari, virtual laboratoriyalar, AI yordamchi, personal xarita,
                  qisqa monitoring, portfolio va hisobotlarni birlashtirgan adaptiv raqamli muhit.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  className="!bg-white !text-[#071722] shadow-[0_12px_26px_rgba(0,0,0,0.18)] hover:!bg-[#eaf8fa] focus-visible:ring-white focus-visible:ring-offset-[#071722]"
                  size="lg"
                >
                  <Link href="/courses">
                    Modullarni ko'rish <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  className="!border-white/40 !bg-white/10 !text-white hover:!border-white/65 hover:!bg-white/20 focus-visible:ring-white focus-visible:ring-offset-[#071722]"
                  size="lg"
                  variant="outline"
                >
                  <Link href="/login">Tizimga kirish</Link>
                </Button>
              </div>
              <div className="flex flex-wrap gap-3 text-sm text-white/90">
                {["Fizika modullari", "Virtual lab", "AI yordamchi", "Personal xarita"].map((item) => (
                  <span className="rounded-full border border-white/16 bg-white/10 px-4 py-2 backdrop-blur" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-white dark:bg-card">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-12 md:grid-cols-2 md:px-6 xl:grid-cols-4">
            {benefitBlocks.map((block) => (
              <Link
                className="rounded-lg border border-border bg-background p-5 transition hover:border-accent hover:shadow-card"
                href={block.href}
                key={block.title}
              >
                <block.icon className="h-6 w-6 text-accent" />
                <h2 className="mt-4 text-lg font-semibold">{block.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{block.description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:px-6 xl:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase text-accent">16-30 mavzular</p>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Fizika mavzulari virtual tajriba va moslashtirish bilan bog'langan
            </h2>
            <p className="text-sm leading-7 text-muted-foreground md:text-base">
              Har bir modul nazariya, STEAM faoliyat, virtual lab, mikro-quiz, rubrika,
              monitoring indikatori va inkluziv izoh bilan ishlashga tayyor.
            </p>
            <Button asChild variant="outline">
              <Link href="/virtual-lab">Virtual laboratoriyani ochish</Link>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {previewTopics.map((topic) => (
              <Card key={topic.number}>
                <CardHeader>
                  <Badge variant="primary">{topic.number}</Badge>
                  <CardTitle>{topic.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-6 text-muted-foreground">{topic.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="bg-[#082333] text-white">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 md:px-6 lg:grid-cols-3">
            {[
              { icon: ShieldCheck, title: "AI yakuniy baho bermaydi", text: "O'qituvchi yoki ekspert tasdig'i yakuniy xulosa uchun majburiy." },
              { icon: Accessibility, title: "Mos interfeys", text: "Shrift, kontrast, kam animatsiya, yozma ko'rsatma va katta tugmalar." },
              { icon: FolderKanban, title: "Portfolio va hisobot", text: "Lab natijalari, personal xarita, refleksiya va ekspert izohlari jamlanadi." },
            ].map((item) => (
              <div className="rounded-lg border border-white/[0.12] bg-white/[0.08] p-5" key={item.title}>
                <item.icon className="h-6 w-6 text-cyan-200" />
                <h2 className="mt-4 text-lg font-semibold">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-white/76">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl space-y-8 px-4 py-14 md:px-6">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold uppercase text-accent">Demo modul</p>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Ochiq katalogdan boshlang
              </h2>
              <p className="text-sm leading-7 text-muted-foreground md:text-base">
                Ro'yxatdan o'tgach talabalar topshiriq, monitoring, AI yordamchi va portfolio oqimiga o'tadi.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/courses">Barcha modullar</Link>
            </Button>
          </div>
          {coursesQuery.isLoading ? (
            <div className="h-64 animate-pulse rounded-lg border border-border bg-card" />
          ) : previewCourses.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {previewCourses.map((course) => (
                <Card key={course.id}>
                  <CardHeader>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="primary">{course.level || "Fizika"}</Badge>
                      {course.duration ? <Badge variant="neutral">{course.duration}</Badge> : null}
                    </div>
                    <CardTitle>{course.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{course.description}</p>
                    <Button asChild className="w-full">
                      <Link href={`/courses/${course.id}`}>Batafsil</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Modullar tez orada taqdim etiladi"
              description="Backend seed yoki o'qituvchi yaratgan modullar katalogda ko'rinadi."
            />
          )}
        </section>
      </main>
    </PublicShell>
  );
}
