"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { ApiRequestError } from "@/lib/api/http";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 2 * 60_000,
            gcTime: 10 * 60_000,
            retry: (failureCount, error) => {
              if (error instanceof ApiRequestError) {
                if ([401, 403, 404, 429].includes(error.statusCode)) {
                  return false;
                }

                if (error.statusCode >= 500) {
                  return failureCount < 1;
                }
              }

              return failureCount < 1;
            },
            retryDelay: (attemptIndex, error) => {
              if (error instanceof ApiRequestError && error.retryAfterMs) {
                return error.retryAfterMs;
              }

              return Math.min(1_000 * 2 ** attemptIndex, 5_000);
            },
            refetchOnWindowFocus: false,
            refetchOnReconnect: false,
          },
          mutations: {
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
