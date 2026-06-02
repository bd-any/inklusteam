import Link from "next/link";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="app-shell overflow-x-hidden bg-[linear-gradient(135deg,#fffaf2_0%,#fff0d7_48%,#ffd48a_100%)] dark:bg-[linear-gradient(135deg,#160d06_0%,#2a1908_100%)]">
      <div className="app-entry-shell mx-auto flex w-full max-w-7xl items-center justify-center">
        <section className="flex w-full min-w-0 items-center justify-center py-4">
          <Card className="w-full max-w-xl border-border/80 bg-white/95 shadow-soft backdrop-blur dark:bg-card/95">
            <CardContent className="space-y-6 p-5 sm:p-6 md:p-8">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2">
                  <Link className="text-sm font-semibold text-primary" href="/">
                    InkluSteam.uz
                  </Link>
                  <h2 className="text-3xl font-semibold tracking-tight">{title}</h2>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
                <ThemeToggle />
              </div>
              {children}
              <div className="flex justify-center">
                <Button asChild className="w-full sm:w-auto" variant="ghost">
                  <Link href="/">Bosh sahifaga qaytish</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
