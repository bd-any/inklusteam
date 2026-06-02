"use client";

import { useMemo, useState } from "react";
import { Calculator, Eclipse, Moon, Orbit, Star, Waves } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const labs = [
  {
    id: "kepler",
    title: "Kepler qonunlari",
    icon: Orbit,
    description: "Orbita ekssentrisiteti va davr-radius bog'lanishini solishtiring.",
  },
  {
    id: "moon",
    title: "Oy fazalari",
    icon: Moon,
    description: "Quyosh, Yer va Oy geometriyasi orqali fazalarni kuzating.",
  },
  {
    id: "eclipse",
    title: "Tutilishlar",
    icon: Eclipse,
    description: "Soya, yarim soya va tekislanish shartlarini tahlil qiling.",
  },
  {
    id: "magnitude",
    title: "Yulduz kattaligi",
    icon: Star,
    description: "Magnituda va yorqinlik nisbatlarini taqqoslang.",
  },
  {
    id: "transit",
    title: "Fotometriya / tranzit egri chizig'i",
    icon: Waves,
    description: "Ekzoplaneta tranzitidagi yorqinlik pasayishini modellashtiring.",
  },
];

export function VirtualLabPage() {
  const [eccentricity, setEccentricity] = useState(35);
  const [phase, setPhase] = useState(62);
  const transit = useMemo(
    () => [98, 98, 97, 93, 88, 84, 88, 93, 97, 98, 98],
    [],
  );

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
        <section className="rounded-lg bg-[#0a1f44] p-6 text-white md:p-8">
          <Badge className="bg-white/10 text-white" variant="neutral">
            VirtualLab
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold md:text-5xl">
            Astronomiya simulyatorlari
          </h1>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {labs.map((lab) => (
            <Card key={lab.id}>
              <CardHeader>
                <lab.icon className="h-5 w-5 text-accent" />
                <CardTitle>{lab.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-muted-foreground">{lab.description}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <Card>
            <CardHeader>
              <CardTitle>Kepler orbitasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid min-h-72 place-items-center rounded-lg border border-border bg-[#071a33]">
                <div
                  className="relative rounded-full border border-sky-200/45"
                  style={{
                    width: `${220 + eccentricity}px`,
                    height: `${220 - eccentricity / 2}px`,
                  }}
                >
                  <span className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_30px_rgba(255,255,255,.65)]" />
                  <span className="absolute right-8 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-sky-300" />
                </div>
              </div>
              <label className="grid gap-2 text-sm">
                Ekssentrisitet
                <input
                  max={90}
                  min={0}
                  onChange={(event) => setEccentricity(Number(event.target.value))}
                  type="range"
                  value={eccentricity}
                />
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Oy fazalari</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid min-h-72 place-items-center rounded-lg border border-border bg-[#071a33]">
                <div className="relative h-44 w-44 rounded-full bg-slate-200">
                  <div
                    className="absolute inset-y-0 right-0 rounded-r-full bg-[#071a33]"
                    style={{ width: `${phase}%` }}
                  />
                </div>
              </div>
              <label className="grid gap-2 text-sm">
                Faza holati
                <input
                  max={100}
                  min={0}
                  onChange={(event) => setPhase(Number(event.target.value))}
                  type="range"
                  value={phase}
                />
              </label>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
          <Card>
            <CardHeader>
              <CardTitle>Yulduz kattaligi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                ["Sirius", 100],
                ["Vega", 72],
                ["Polaris", 38],
              ].map(([name, value]) => (
                <div className="space-y-2" key={name}>
                  <div className="flex justify-between text-sm">
                    <span>{name}</span>
                    <span>{value}%</span>
                  </div>
                  <Progress value={Number(value)} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tranzit egri chizig'i</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex h-64 items-end gap-2 rounded-lg border border-border bg-muted p-4">
                {transit.map((value, index) => (
                  <div className="flex flex-1 flex-col items-center gap-2" key={index}>
                    <span
                      className="w-full rounded-t bg-accent"
                      style={{ height: `${value * 1.8}px` }}
                    />
                    <span className="text-[10px] text-muted-foreground">{index + 1}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <Card>
          <CardHeader>
            <Calculator className="h-5 w-5 text-accent" />
            <CardTitle>Lab hisoboti topshirish oqimi</CardTitle>
          </CardHeader>
        </Card>
      </main>
    </PublicShell>
  );
}
