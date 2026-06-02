"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { dashboardHomeByRole } from "@/config/navigation";
import { useAuth } from "@/lib/providers/auth-provider";

export default function TelegramEntryPage() {
  const router = useRouter();
  const { isLoading, user } = useAuth();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    router.replace(user ? dashboardHomeByRole[user.role] ?? "/login" : "/login");
  }, [isLoading, router, user]);

  return (
    <div className="app-shell overflow-x-hidden bg-background">
      <div className="app-entry-shell mx-auto flex max-w-3xl items-start justify-center py-2 md:py-0">
        <Card className="w-full max-w-xl">
          <CardContent className="flex flex-col items-center gap-5 p-6 text-center sm:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                InkluSteam.uz ishga tushirilmoqda
              </h1>
              <p className="text-sm leading-6 text-muted-foreground">
                Sessiya tekshirilmoqda. Siz tizimga kirgan bo&apos;lsangiz, rolingizga
                mos boshqaruv paneliga yo&apos;naltirilasiz.
              </p>
            </div>
            {!isLoading && !user ? (
              <Button asChild className="w-full sm:w-auto">
                <Link href="/login">Kirish sahifasiga o&apos;tish</Link>
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
