"use client";

import { MoonStar, SunMedium } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { useTelegramWebApp } from "@/lib/providers/telegram-web-app-provider";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { isTelegramMiniApp } = useTelegramWebApp();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <Button size="icon" variant="outline" aria-label="Theme toggle" />;
  }

  if (isTelegramMiniApp) {
    return null;
  }

  const isDark = resolvedTheme === "dark";

  return (
    <Button
      size="icon"
      variant="outline"
      aria-label="Mavzuni almashtirish"
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
    </Button>
  );
}
