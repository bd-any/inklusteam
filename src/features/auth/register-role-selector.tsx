"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const items = [
  {
    title: "Talaba akkaunti",
    description: "Talaba sifatida ro'yxatdan o'ting.",
    href: "/register/student",
    icon: GraduationCap,
    cta: "Ro'yxatdan o'tish",
  }
];

export function RegisterRoleSelector() {
  return (
    <div className="space-y-4">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <Card key={item.href}>
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </div>
              <Button className="w-full sm:w-auto">
                <Link className="text-sm" href={item.href}>{item.cta}</Link>
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
