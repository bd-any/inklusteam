"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BarChart3,
  Bot,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FolderKanban,
  GraduationCap,
  Layers3,
  Users,
} from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { publicService } from "@/lib/api/services";

const audience = [
  {
    title: "Talabalar",
    text: "Fizika modullarini o‘rganadi, virtual laboratoriyalarni bajaradi, topshiriqlarni moslashtiradi va o‘z portfolio natijalarini yig‘ib boradi.",
    icon: GraduationCap,
  },
  {
    title: "O'qituvchilar",
    text: "Mavzu, laboratoriya, test, rubrika va metodik topshiriqlarni yaratadi. Talabalarning ishlari, monitoringi va kompetensiya rivojlanishini kuzatadi.",
    icon: BookOpen,
  },
  {
    title: "Administratorlar",
    text: "Foydalanuvchilar, guruhlar, modullar, laboratoriyalar va umumiy hisobotlarni boshqaradi. Platformaning barqaror ishlashini nazorat qiladi.",
    icon: Users,
  },
];

const simplifications = [
  "Fizika modullarini tartibli yuritish",
  "Virtual laboratoriyalarni bajarish",
  "Inklyuziv topshiriqlarni moslashtirish",
  "Qisqa intervalli monitoring olib borish",
  "Personal xarita va portfolio shakllantirish",
  "AI yordamida metodik material tayyorlash",
];

const learningFlow = [
  "O‘qituvchi fizika modulini yaratadi",
  "Laboratoriya, topshiriq va rubrikani joylaydi",
  "Talaba tajribani bajaradi va natijani topshiradi",
  "Monitoring, portfolio va kompetensiya xaritasi shakllanadi",
];

const capabilities = [
  { title: "Fizika modullari", icon: FolderKanban },
  { title: "Virtual laboratoriyalar", icon: Layers3 },
  { title: "Testlar", icon: ClipboardCheck },
  { title: "Moslashtirilgan topshiriqlar", icon: CheckCircle2 },
  { title: "Personal xarita", icon: FolderKanban },
  { title: "Kompetensiya xaritasi", icon: BarChart3 },
  { title: "Monitoring va hisobotlar", icon: BarChart3 },
  { title: "AI yordamchi", icon: Bot },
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
        <section className="relative isolate overflow-hidden bg-[#1b1209] text-white">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-20 bg-cover bg-center"
            style={{ backgroundImage: "url('/inklusteam-hero.png')" }}
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#1b1209]/24" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(27,18,9,.98)_0%,rgba(49,31,12,.86)_42%,rgba(88,48,8,.28)_100%)]" />

          <div className="mx-auto flex min-h-[calc(100svh-112px)] max-w-7xl items-center px-4 py-14 md:px-6 lg:py-20">
            <div className="max-w-3xl space-y-7">
              <Badge className="border-white/15 bg-white/10 text-white" variant="neutral">

                Bo‘lajak o‘qituvchilar uchun inklyuziv STEAM muhit
              </Badge>
              <div className="space-y-4">
                <h1 className="text-5xl font-semibold leading-tight md:text-7xl">
                  InkluSteam.uz
                </h1>
                <p className="max-w-2xl text-base leading-7 text-white/86 md:text-xl">
                  Fizika mavzularini virtual laboratoriya, moslashtirilgan topshiriq, personal xarita, monitoring va AI-yordamchi orqali o‘rganish hamda loyihalash uchun raqamli platforma.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  className="!bg-white !text-[#1b1209] shadow-[0_12px_26px_rgba(0,0,0,0.18)] hover:!bg-[#fff4e3] focus-visible:ring-white focus-visible:ring-offset-[#1b1209]"
                  size="lg"
                >
                  <Link href="/courses">
                    Modullarni ko'rish <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  className="!border-white/40 !bg-white/10 !text-white hover:!border-white/65 hover:!bg-white/20 focus-visible:ring-white focus-visible:ring-offset-[#1b1209]"
                  size="lg"
                  variant="outline"
                >
                  <Link href="/login">Tizimga kirish</Link>
                </Button>
              </div>
              <div className="flex flex-wrap gap-3 text-sm text-white/90">
                {["Virtual laboratoriyalar", "Personal xarita", "Monitoring", "AI-yordamchi"].map((item) => (
                  <span className="rounded-full border border-white/16 bg-white/10 px-4 py-2 backdrop-blur" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-white dark:bg-card">
          <div className="mx-auto max-w-7xl px-4 py-14 md:px-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold uppercase text-accent">Platforma kimlar uchun?</p>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Fizika ta’limini inklyuziv STEAM yondashuvi bilan tashkil etish
              </h2>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {audience.map((item) => (
                <Card key={item.title}>
                  <CardHeader>
                    <item.icon className="h-7 w-7 text-accent" />
                    <CardTitle>{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-6 text-muted-foreground">{item.text}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:px-6 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase text-accent">InkluSteam.uz NIMANI HAL QILADI</p>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Fizika laboratoriyalari va metodik topshiriqlar bir tizimda jamlanadi
            </h2>
            <p className="text-sm leading-7 text-muted-foreground md:text-base">
              Platforma bo‘lajak o‘qituvchilarga fizika mavzularini shunchaki o‘qish emas, balki ularni inklyuziv ta’limga moslab loyihalash imkonini beradi. Har bir mavzu laboratoriya, topshiriq, baholash mezoni, monitoring va metodik izoh bilan bog‘lanadi.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {simplifications.map((item) => (
              <div className="rounded-lg border border-border bg-card p-4 shadow-card" key={item}>
                <CheckCircle2 className="h-5 w-5 text-accent" />
                <p className="mt-3 text-sm font-medium leading-6">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[#2a1908] text-white">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:px-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase text-amber-300">O‘QUV JARAYONI QANDAY TASHKIL ETILADI?</p>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Mavzudan laboratoriyagacha bo‘lgan yo‘l aniq ko‘rinadi
              </h2>
              <p className="text-sm leading-7 text-white/76 md:text-base">
                Talaba mavzuni o‘rganadi, virtual tajribani bajaradi, natijani tahlil qiladi va inklyuziv moslashtirish bo‘yicha metodik yechim ishlab chiqadi. O‘qituvchi esa jarayonni baholaydi va rivojlanish dinamikasini kuzatadi.
              </p>
            </div>
            <div className="grid gap-3">
              {learningFlow.map((item, index) => (
                <div className="flex gap-4 rounded-lg border border-white/[0.14] bg-white/[0.08] p-4" key={item}>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-amber-400 font-semibold text-[#2a1908]">
                    {index + 1}
                  </span>
                  <p className="self-center text-sm font-medium text-white/88">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:px-6 lg:grid-cols-[1.05fr_0.95fr]">
          <Card>
            <CardHeader>
              <Bot className="h-7 w-7 text-accent" />
              <CardTitle>AI-yordamchi qanday yordam beradi?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
              <p>AI-yordamchi fizika mavzusini tushuntirish, laboratoriya yo‘riqnomasini tayyorlash, test va rubrika loyihasini tuzish, topshiriqni inklyuziv ehtiyojga moslashtirish bo‘yicha taklif beradi.</p>
              {/* <p>Talabaga mavzuni sodda tushuntirish, qiyin joyni qayta izohlash va yo'naltiruvchi maslahat berish uchun ishlatiladi.</p> */}
              <p className="rounded-lg border border-accent/30 bg-accent/10 p-3 text-foreground">
                AI yakuniy baho qo‘ymaydi. Natija va xulosa o‘qituvchi tomonidan tekshiriladi va tasdiqlanadi.
              </p>
            </CardContent>
          </Card>
          <div className="grid gap-3 sm:grid-cols-2">
            {capabilities.map((item) => (
              <div className="rounded-lg border border-border bg-card p-4 shadow-card" key={item.title}>
                <item.icon className="h-5 w-5 text-accent" />
                <p className="mt-3 text-sm font-semibold">{item.title}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl space-y-8 px-4 pb-14 md:px-6">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold uppercase text-accent">FIZIKA MODULLARI</p>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Virtual laboratoriyalardan boshlang
              </h2>
              <p className="text-sm leading-7 text-muted-foreground md:text-base">
                Platformada fizika mavzulari nazariy izoh, virtual tajriba, topshiriq, test va metodik tahlil bilan birgalikda beriladi. Har bir modul talabaning amaliy faoliyati va kompetensiya rivojlanishi bilan bog‘lanadi.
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
                      <Badge variant="primary">{course.level || "Modul"}</Badge>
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
