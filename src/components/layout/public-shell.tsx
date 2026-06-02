"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Orbit, X } from "lucide-react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { dashboardHomeByRole, publicLinks } from "@/config/navigation";
import { useAuth } from "@/lib/providers/auth-provider";
import { cn } from "@/lib/utils";

export function PublicShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dashboardHref = user ? dashboardHomeByRole[user.role] : "/login";
  const isActiveLink = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 min-h-16 border-b border-border/80 bg-white/95 backdrop-blur dark:bg-[#071426]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
          <Link className="flex shrink-0 items-center gap-3" href="/">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Orbit className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-semibold">InkluSteam.uz</span>
              <span className="block truncate text-xs text-muted-foreground">
                Raqamli astronomiya ta'limi
              </span>
            </span>
          </Link>

          <nav className="ml-auto hidden shrink-0 items-center gap-1 whitespace-nowrap xl:flex">
            {publicLinks.map((item) => {
              const active = isActiveLink(item.href);

              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex h-10 items-center justify-center rounded-md px-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                  href={item.href}
                  key={item.href}
                >
                  {item.title}
                  {active ? (
                    <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-0">
            <ThemeToggle />
            <Button asChild className="hidden h-10 whitespace-nowrap px-4 sm:inline-flex" variant="outline">
              <Link href="/register/student">Ro'yxatdan o'tish</Link>
            </Button>
            <Button className="h-10 whitespace-nowrap px-4">
              <Link href={dashboardHref}>{user ? "Panel" : "Kirish"}</Link>
            </Button>
            <Button
              aria-label="Menyuni ochish"
              className="xl:hidden"
              onClick={() => setOpen((value) => !value)}
              size="icon"
              variant="outline"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <div
          className={cn(
            "border-t border-border bg-card px-4 py-3 xl:hidden",
            open ? "block" : "hidden",
          )}
        >
          <nav className="mx-auto grid max-w-7xl gap-1">
            {publicLinks.map((item) => {
              const active = isActiveLink(item.href);

              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex h-10 items-center rounded-md px-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                  href={item.href}
                  key={item.href}
                  onClick={() => setOpen(false)}
                >
                  {item.title}
                  {active ? (
                    <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent" />
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
