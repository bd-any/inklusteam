export type TelegramColorScheme = "light" | "dark";

export interface TelegramThemeParams {
  bg_color?: string;
  button_color?: string;
  button_text_color?: string;
  destructive_text_color?: string;
  header_bg_color?: string;
  hint_color?: string;
  link_color?: string;
  secondary_bg_color?: string;
  section_bg_color?: string;
  section_header_text_color?: string;
  subtitle_text_color?: string;
  text_color?: string;
}

export interface TelegramInsets {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface TelegramWebApp {
  colorScheme?: TelegramColorScheme;
  themeParams?: TelegramThemeParams;
  viewportHeight?: number;
  viewportStableHeight?: number;
  isExpanded?: boolean;
  safeAreaInset?: TelegramInsets;
  contentSafeAreaInset?: TelegramInsets;
  ready: () => void;
  expand: () => void;
  onEvent?: (event: string, callback: () => void) => void;
  offEvent?: (event: string, callback: () => void) => void;
  setBackgroundColor?: (color: string) => void;
  setHeaderColor?: (color: string) => void;
  disableVerticalSwipes?: () => void;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

export function getTelegramWebApp() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.Telegram?.WebApp ?? null;
}

export function getTelegramColorScheme(webApp: TelegramWebApp | null) {
  return webApp?.colorScheme === "dark" ? "dark" : "light";
}

export function getTelegramViewportHeight(webApp: TelegramWebApp | null) {
  if (!webApp) {
    return 0;
  }

  return Math.max(
    webApp.viewportStableHeight ?? 0,
    webApp.viewportHeight ?? 0,
    typeof window !== "undefined" ? window.innerHeight : 0,
  );
}

export function getTelegramInsets(insets?: TelegramInsets) {
  return {
    top: insets?.top ?? 0,
    right: insets?.right ?? 0,
    bottom: insets?.bottom ?? 0,
    left: insets?.left ?? 0,
  };
}
