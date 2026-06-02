"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BatteryCharging, Calculator, FlaskConical, Radiation, SunMedium, Zap } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { platformService } from "@/lib/api/services";

const labIcons = [Zap, Calculator, SunMedium, Radiation, FlaskConical];

export function VirtualLabContent() {
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(12);
  const [lensDistance, setLensDistance] = useState(40);
  const labsQuery = useQuery({
    queryKey: ["platform-virtual-labs"],
    queryFn: () => platformService.getVirtualLabs(),
  });
  const current = resistance ? voltage / resistance : 0;
  const labRows = labsQuery.data ?? [];
  const solarValues = useMemo(() => [42, 58, 73, 91, 76, 61], []);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
      <section className="rounded-lg bg-[#092034] p-6 text-white md:p-8">
        <Badge className="bg-white/10 text-white" variant="neutral">
          Virtual laboratoriya
        </Badge>
        <h1 className="mt-4 text-3xl font-semibold md:text-5xl">
          Fizika tajribalarini xavfsiz va moslashuvchan bajaring
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-white/78 md:text-base">
          Parametrlarni o'zgartiring, natijani yozing, xavfsizlik eslatmasini tekshiring va
          inkluziv moslashtirish variantlarini tanlang.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {labRows.map((lab, index) => {
          const Icon = labIcons[index % labIcons.length];
          return (
            <Card key={lab.id}>
              <CardHeader>
                <Icon className="h-5 w-5 text-accent" />
                <CardTitle>{lab.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-muted-foreground">{lab.purpose}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Om qonuni</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid min-h-72 place-items-center rounded-lg border border-border bg-[#071722] p-5 text-white">
              <div className="w-full max-w-md space-y-5">
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <span className="h-2 rounded-full bg-cyan-300" />
                  <BatteryCharging className="h-9 w-9 text-amber-300" />
                  <span className="h-2 rounded-full bg-cyan-300" />
                </div>
                <div className="rounded-lg border border-white/[0.18] bg-white/[0.08] p-4">
                  <p className="text-sm text-white/70">I = U / R</p>
                  <p className="mt-2 text-4xl font-semibold">{current.toFixed(2)} A</p>
                </div>
              </div>
            </div>
            <label className="grid gap-2 text-sm">
              Kuchlanish: {voltage} V
              <input max={12} min={1} onChange={(event) => setVoltage(Number(event.target.value))} type="range" value={voltage} />
            </label>
            <label className="grid gap-2 text-sm">
              Qarshilik: {resistance} Ohm
              <input max={30} min={2} onChange={(event) => setResistance(Number(event.target.value))} type="range" value={resistance} />
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Linzaning optik kuchi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid min-h-72 place-items-center rounded-lg border border-border bg-[#071722] p-5">
              <div className="relative h-44 w-full max-w-md">
                <span className="absolute left-2 top-1/2 h-1 w-28 -translate-y-1/2 rounded bg-amber-300" />
                <span className="absolute left-[45%] top-4 h-36 w-8 rounded-full border border-cyan-200 bg-cyan-300/25" />
                <span className="absolute right-4 top-1/2 h-1 rounded bg-cyan-300" style={{ width: `${lensDistance}%` }} />
              </div>
            </div>
            <label className="grid gap-2 text-sm">
              Fokus masofasi modeli
              <input max={70} min={20} onChange={(event) => setLensDistance(Number(event.target.value))} type="range" value={lensDistance} />
            </label>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader>
            <CardTitle>Quyosh batareyasi natijalari</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {solarValues.map((value, index) => (
              <div className="space-y-2" key={index}>
                <div className="flex justify-between text-sm">
                  <span>Burchak {index + 1}</span>
                  <span>{value}%</span>
                </div>
                <Progress value={value} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Natija yozuvi va inkluziv variantlar</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {["Yozma yo'riqnoma", "Yuqori kontrast", "Kam animatsiya", "Katta boshqaruv", "Subtitr", "Soddalashtirilgan rejim"].map((item) => (
              <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm font-medium" key={item}>
                {item}
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

export function VirtualLabPage() {
  return (
    <PublicShell>
      <VirtualLabContent />
    </PublicShell>
  );
}
