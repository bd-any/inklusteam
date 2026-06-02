import { Inbox } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  embedded = false,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  embedded?: boolean;
}) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-10 text-center">
      <div className="rounded-lg bg-muted p-4 text-muted-foreground">
        <Inbox className="h-6 w-6" />
      </div>
      <div className="space-y-1">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      </div>
      {actionLabel ? <Button onClick={onAction}>{actionLabel}</Button> : null}
    </div>
  );

  if (embedded) {
    return <div className="rounded-lg border border-dashed border-border/70 bg-muted/20">{content}</div>;
  }

  return (
    <Card>
      <CardContent>{content}</CardContent>
    </Card>
  );
}
