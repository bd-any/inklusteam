"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Download, Search, Sparkles } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { astroDataService, type AstroDataResult } from "@/lib/api/services";

const sources: Array<{ id: AstroDataResult["source"]; label: string }> = [
  { id: "simbad", label: "SIMBAD" },
  { id: "nasa_exoplanet_archive", label: "NASA Exoplanet Archive" },
  { id: "sdss", label: "SDSS" },
];

export function AstroDataHubPage() {
  const [source, setSource] = useState<AstroDataResult["source"]>("simbad");
  const [query, setQuery] = useState("M31");
  const searchMutation = useMutation({
    mutationFn: () => astroDataService.search(source, query),
  });
  const result = searchMutation.data;

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-6">
        <section className="rounded-lg bg-[#0a1f44] p-6 text-white md:p-8">
          <Badge className="bg-white/10 text-white" variant="neutral">
            AstroData Hub
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold md:text-5xl">
            Astronomik ma'lumotlar qidiruvi
          </h1>
        </section>

        <section className="grid gap-4 lg:grid-cols-[24rem_1fr]">
          <Card>
            <CardHeader>
              <CardTitle>Obyekt qidirish</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="grid gap-2 text-sm">
                Manba
                <select
                  className="h-10 rounded-md border border-input bg-card px-3"
                  onChange={(event) => setSource(event.target.value as AstroDataResult["source"])}
                  value={source}
                >
                  {sources.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm">
                Obyekt yoki parametr
                <Input onChange={(event) => setQuery(event.target.value)} value={query} />
              </label>
              <Button
                className="w-full"
                disabled={searchMutation.isPending || !query.trim()}
                onClick={() => searchMutation.mutate()}
              >
                <Search className="h-4 w-4" />
                {searchMutation.isPending ? "Qidirilmoqda..." : "Qidirish"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Normalizatsiya qilingan natijalar</CardTitle>
            </CardHeader>
            <CardContent>
              {result ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[42rem] border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border text-left">
                        {result.columns.map((column) => (
                          <th className="px-3 py-2 font-semibold" key={column}>
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.map((row, index) => (
                        <tr className="border-b border-border/70" key={index}>
                          {result.columns.map((column) => (
                            <td className="px-3 py-2 text-muted-foreground" key={column}>
                              {String(row[column] ?? "-")}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                  Qidiruv natijasi shu yerda ko'rinadi.
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <Download className="h-5 w-5 text-accent" />
              <CardTitle>CSV yuklab olish</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {result?.csvDownloadReady ? "CSV tayyor." : "CSV eksport placeholder holatida."}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Vizualizatsiya</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex h-36 items-end gap-2 rounded-lg bg-muted p-4">
                {[40, 74, 52, 88, 66, 95].map((value, index) => (
                  <span
                    className="flex-1 rounded-t bg-accent"
                    key={index}
                    style={{ height: `${value}%` }}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Sparkles className="h-5 w-5 text-accent" />
              <CardTitle>AI talqin</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">
                {result?.aiInterpretation?.text ??
                  "AI provayder ulanmagan bo'lsa qoida asosidagi qisqa ta'limiy izoh beriladi."}
              </p>
            </CardContent>
          </Card>
        </section>
      </main>
    </PublicShell>
  );
}
