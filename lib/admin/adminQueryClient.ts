import { QueryClient } from "@tanstack/react-query";
import { isAuthRedirectError } from "@/lib/api";
import { ADMIN_QUERY_STALE_MS } from "./adminQueryKeys";

let client: QueryClient | null = null;

export function createAdminQueryClient(): QueryClient {
  const next = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: ADMIN_QUERY_STALE_MS,
        gcTime: 30 * 60_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (isAuthRedirectError(error)) return false;
          return failureCount < 2;
        },
      },
    },
  });
  client = next;
  return next;
}

export function getAdminQueryClient(): QueryClient | null {
  return client;
}

export function cacheAdminQueryData<T>(queryKey: readonly unknown[], data: T): void {
  client?.setQueryData(queryKey, data);
}
