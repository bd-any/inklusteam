"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CompetencyPoint } from "@/types";

export function CompetencyRadarChart({
  data,
  title = "Kompetensiyalar radari",
}: {
  data: CompetencyPoint[];
  title?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data}>
              <PolarGrid stroke="rgba(148, 163, 184, 0.35)" />
              <PolarAngleAxis
                dataKey="label"
                tick={{ fill: "currentColor", fontSize: 12 }}
              />
              <Radar
                dataKey="score"
                stroke="#0f766e"
                fill="#0f766e"
                fillOpacity={0.25}
              />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-border/70 bg-muted/30 px-4 text-center">
            <div className="space-y-1">
              <p className="font-semibold">Hozircha ma&apos;lumot yo&apos;q</p>
              <p className="text-sm text-muted-foreground">
                Kompetensiya radari uchun yetarli ma&apos;lumot topilmadi.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
