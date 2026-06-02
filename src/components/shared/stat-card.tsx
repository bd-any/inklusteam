import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { DashboardStat } from "@/types";

const toneToVariant = {
  primary: "primary",
  success: "success",
  warning: "warning",
  danger: "danger",
} as const;

export function StatCard({ stat }: { stat: DashboardStat }) {
  return (
    <Card className="h-full min-w-0 overflow-hidden border-border/70 bg-card/90">
      <CardContent className="flex h-full min-w-0 flex-col justify-between gap-4 p-5">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
          <p className="min-w-0 truncate text-sm text-muted-foreground">{stat.label}</p>
          {stat.tone ? (
            <Badge className="shrink-0" variant={toneToVariant[stat.tone] ?? "neutral"}>
              Faol
            </Badge>
          ) : null}
        </div>
        <div className="min-w-0 space-y-2">
          <p className="break-words text-2xl font-semibold tracking-tight md:text-3xl">{stat.value}</p>
          <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{stat.change}</p>
        </div>
      </CardContent>
    </Card>
  );
}
