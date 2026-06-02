"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";

import {
  getTelegramColorScheme,
  getTelegramInsets,
  getTelegramViewportHeight,
  getTelegramWebApp,
} from "@/lib/telegram/web-app";

interface TelegramWebAppContextValue {
  isTelegramMiniApp: boolean;
  colorScheme: "light" | "dark" | null;
}

const TelegramWebAppContext = createContext<TelegramWebAppContextValue>({
  isTelegramMiniApp: false,
  colorScheme: null,
});

function resetTelegramCss(root: HTMLElement) {
  root.dataset.telegramMiniApp = "false";
  root.removeAttribute("data-telegram-color-scheme");

  [
    "--tg-safe-top",
    "--tg-safe-right",
    "--tg-safe-bottom",
    "--tg-safe-left",
    "--tg-content-safe-top",
    "--tg-content-safe-right",
    "--tg-content-safe-bottom",
    "--tg-content-safe-left",
    "--app-height",
    "--tg-bg-color",
    "--tg-card-color",
    "--tg-foreground-color",
    "--tg-muted-foreground-color",
    "--tg-primary-color",
    "--tg-primary-foreground-color",
    "--tg-danger-color",
  ].forEach((key) => root.style.removeProperty(key));
}

export function TelegramWebAppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { setTheme } = useTheme();
  const [state, setState] = useState<TelegramWebAppContextValue>({
    isTelegramMiniApp: false,
    colorScheme: null,
  });

  useEffect(() => {
    const root = document.documentElement;
    let activeCleanup = () => {};
    let pollId: number | null = null;
    let initialized = false;

    const initializeTelegram = () => {
      if (initialized) {
        return true;
      }

      const webApp = getTelegramWebApp();

      if (!webApp) {
        return false;
      }

      initialized = true;

      const applyTelegramState = () => {
        const currentWebApp = getTelegramWebApp();

        if (!currentWebApp) {
          return;
        }

        const safeArea = getTelegramInsets(currentWebApp.safeAreaInset);
        const contentSafeArea = getTelegramInsets(currentWebApp.contentSafeAreaInset);
        const themeParams = currentWebApp.themeParams ?? {};
        const colorScheme = getTelegramColorScheme(currentWebApp);

        root.dataset.telegramMiniApp = "true";
        root.dataset.telegramColorScheme = colorScheme;
        root.style.setProperty(
          "--app-height",
          `${Math.max(getTelegramViewportHeight(currentWebApp), 320)}px`,
        );
        root.style.setProperty("--tg-safe-top", `${safeArea.top}px`);
        root.style.setProperty("--tg-safe-right", `${safeArea.right}px`);
        root.style.setProperty("--tg-safe-bottom", `${safeArea.bottom}px`);
        root.style.setProperty("--tg-safe-left", `${safeArea.left}px`);
        root.style.setProperty(
          "--tg-content-safe-top",
          `${contentSafeArea.top || safeArea.top}px`,
        );
        root.style.setProperty(
          "--tg-content-safe-right",
          `${contentSafeArea.right || safeArea.right}px`,
        );
        root.style.setProperty(
          "--tg-content-safe-bottom",
          `${contentSafeArea.bottom || safeArea.bottom}px`,
        );
        root.style.setProperty(
          "--tg-content-safe-left",
          `${contentSafeArea.left || safeArea.left}px`,
        );

        const variableMap = {
          "--tg-bg-color": themeParams.bg_color,
          "--tg-card-color": themeParams.section_bg_color ?? themeParams.secondary_bg_color,
          "--tg-foreground-color":
            themeParams.text_color ?? themeParams.section_header_text_color,
          "--tg-muted-foreground-color":
            themeParams.hint_color ?? themeParams.subtitle_text_color,
          "--tg-primary-color": themeParams.button_color ?? themeParams.link_color,
          "--tg-primary-foreground-color": themeParams.button_text_color,
          "--tg-danger-color": themeParams.destructive_text_color,
        };

        Object.entries(variableMap).forEach(([key, value]) => {
          if (value) {
            root.style.setProperty(key, value);
          }
        });

        setTheme(colorScheme);
        setState({
          isTelegramMiniApp: true,
          colorScheme,
        });
      };

      const handleThemeChanged = () => {
        applyTelegramState();
      };

      const handleViewportChanged = () => {
        applyTelegramState();
      };

      applyTelegramState();

      try {
        webApp.ready();
        webApp.expand();
        webApp.disableVerticalSwipes?.();
      } catch {
        // Ignore Telegram WebApp capability differences across clients.
      }

      try {
        if (webApp.themeParams?.bg_color) {
          webApp.setBackgroundColor?.(webApp.themeParams.bg_color);
          webApp.setHeaderColor?.(webApp.themeParams.bg_color);
        }
      } catch {
        // Ignore Telegram WebApp capability differences across clients.
      }

      webApp.onEvent?.("themeChanged", handleThemeChanged);
      webApp.onEvent?.("viewportChanged", handleViewportChanged);
      webApp.onEvent?.("safeAreaChanged", handleViewportChanged);
      webApp.onEvent?.("contentSafeAreaChanged", handleViewportChanged);
      window.addEventListener("resize", handleViewportChanged);
      window.addEventListener("orientationchange", handleViewportChanged);

      activeCleanup = () => {
        webApp.offEvent?.("themeChanged", handleThemeChanged);
        webApp.offEvent?.("viewportChanged", handleViewportChanged);
        webApp.offEvent?.("safeAreaChanged", handleViewportChanged);
        webApp.offEvent?.("contentSafeAreaChanged", handleViewportChanged);
        window.removeEventListener("resize", handleViewportChanged);
        window.removeEventListener("orientationchange", handleViewportChanged);
      };

      return true;
    };

    if (!initializeTelegram()) {
      setState({
        isTelegramMiniApp: false,
        colorScheme: null,
      });

      pollId = window.setInterval(() => {
        if (initializeTelegram() && pollId) {
          window.clearInterval(pollId);
          pollId = null;
        }
      }, 250);
    }

    return () => {
      if (pollId) {
        window.clearInterval(pollId);
      }

      activeCleanup();
      resetTelegramCss(root);
      setState({
        isTelegramMiniApp: false,
        colorScheme: null,
      });
    };
  }, [setTheme]);

  const value = useMemo(() => state, [state]);

  return (
    <TelegramWebAppContext.Provider value={value}>
      {children}
    </TelegramWebAppContext.Provider>
  );
}

export function useTelegramWebApp() {
  return useContext(TelegramWebAppContext);
}
