import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="app-shell overflow-x-hidden bg-background">
      <div className="app-entry-shell mx-auto flex max-w-3xl items-start justify-center py-2 md:py-0">
        <Card className="w-full max-w-xl">
          <CardContent className="flex flex-col items-center gap-5 p-6 text-center sm:p-8">
            <div className="space-y-2">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">
                404
              </p>
              <h1 className="text-3xl font-semibold tracking-tight">
                Sahifa topilmadi
              </h1>
              <p className="text-sm leading-6 text-muted-foreground sm:text-base">
                Siz qidirayotgan sahifa mavjud emas yoki ko&apos;chirilgan.
              </p>
            </div>
            <Button asChild className="w-full sm:w-auto">
              <Link href="/login">Kirish sahifasiga o&apos;tish</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
