"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";

import { authService } from "@/lib/api/services";
import { ApiRequestError } from "@/lib/api/http";
import { clearSession, readSession, writeSession } from "@/lib/api/session";
import type { Role, User } from "@/types";
import type {
  LoginValues,
  ProfileValues,
  RegisterValues,
} from "@/lib/validators/forms";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

interface AuthContextValue {
  user: User | null;
  role: Role | null;
  isLoading: boolean;
  login: (values: LoginValues) => Promise<User>;
  register: (values: RegisterValues, requestedRole?: Role) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (values: ProfileValues) => Promise<User>;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function setRoleCookie(role: Role) {
  document.cookie = `sp_role=${role}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
}

function clearRoleCookie() {
  document.cookie = "sp_role=; path=/; max-age=0; SameSite=Lax";
}

function isTerminalSessionError(error: unknown) {
  return (
    error instanceof ApiRequestError &&
    (error.statusCode === 401 || error.statusCode === 403)
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function applySession(nextUser: User | null, clearQueries = true) {
    setUser(nextUser);

    if (nextUser) {
      const currentSession = readSession();
      if (currentSession) {
        writeSession({
          ...currentSession,
          user: nextUser,
        });
      }
      setRoleCookie(nextUser.role);
    } else {
      clearSession();
      clearRoleCookie();
    }

    if (clearQueries) {
      queryClient.clear();
    }
  }

  async function refreshUser() {
    try {
      const currentUser = await authService.getCurrentUser({ force: true });
      await applySession(currentUser, false);
      return currentUser;
    } catch (error) {
      if (isTerminalSessionError(error)) {
        await applySession(null, false);
        return null;
      }

      return user ?? readSession()?.user ?? null;
    }
  }

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      const session = readSession();

      if (!session) {
        if (mounted) {
          setIsLoading(false);
        }
        return;
      }

      if (mounted) {
        setUser(session.user);
        setRoleCookie(session.user.role);
      }

      try {
        const currentUser = await authService.getCurrentUser();
        if (!mounted) {
          return;
        }
        setUser(currentUser);
        writeSession({
          ...session,
          user: currentUser,
        });
        setRoleCookie(currentUser.role);
      } catch (error) {
        if (!mounted) {
          return;
        }
        if (isTerminalSessionError(error)) {
          clearSession();
          clearRoleCookie();
          setUser(null);
        } else {
          setUser(session.user);
          setRoleCookie(session.user.role);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, []);

  const value: AuthContextValue = {
    user,
    role: user?.role ?? null,
    isLoading,
    login: async (values) => {
      const session = await authService.signIn(values);
      writeSession(session);
      await applySession(session.user);
      return session.user;
    },
    register: async (values, requestedRole = "student") => {
      const session = await authService.register(values, requestedRole);
      if (session.user.role !== requestedRole) {
        clearSession();
        clearRoleCookie();
        setUser(null);
        queryClient.clear();
        throw new Error("Backend ushbu rol uchun ochiq ro'yxatdan o'tishni qo'llab-quvvatlamaydi");
      }
      writeSession(session);
      await applySession(session.user);
      return session.user;
    },
    logout: async () => {
      try {
        await authService.logout();
      } finally {
        await applySession(null);
      }
    },
    updateProfile: async (values) => {
      const updatedUser = await authService.updateProfile(values);
      await applySession(updatedUser, false);
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
      return updatedUser;
    },
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
