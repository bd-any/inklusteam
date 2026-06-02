"use client";

import type { User } from "@/types";

const SESSION_KEY = "sp_session";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn?: string;
  refreshTokenExpiresIn?: string;
}

export interface AuthSession {
  user: User;
  tokens: AuthTokens;
}

function isBrowser() {
  return typeof window !== "undefined";
}

export function readSession(): AuthSession | null {
  if (!isBrowser()) {
    return null;
  }

  const rawValue = window.localStorage.getItem(SESSION_KEY);

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as AuthSession;
  } catch {
    clearSession();
    return null;
  }
}

export function writeSession(session: AuthSession) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(SESSION_KEY);
}

export function readAccessToken() {
  return readSession()?.tokens.accessToken ?? null;
}

export function readRefreshToken() {
  return readSession()?.tokens.refreshToken ?? null;
}
