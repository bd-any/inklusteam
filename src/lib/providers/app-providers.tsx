"use client";

import { Toaster } from "sonner";

import { AuthProvider } from "@/lib/providers/auth-provider";
import { QueryProvider } from "@/lib/providers/query-provider";
import { TelegramWebAppProvider } from "@/lib/providers/telegram-web-app-provider";
import { ThemeProvider } from "@/lib/providers/theme-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <TelegramWebAppProvider>
        <QueryProvider>
          <AuthProvider>
            {children}
            <Toaster
              richColors
              closeButton
              position="top-right"
              toastOptions={{
                classNames: {
                  toast:
                    "!border-border !bg-card !text-card-foreground !shadow-soft",
                },
              }}
            />
          </AuthProvider>
        </QueryProvider>
      </TelegramWebAppProvider>
    </ThemeProvider>
  );
}
