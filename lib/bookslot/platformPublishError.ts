import { ApiRequestError } from "@/lib/api";

export function platformPublishErrorMessage(
  err: unknown,
  fallback: string,
  needServices: string,
): string {
  if (!(err instanceof ApiRequestError)) return fallback;
  const body = err.message;
  if (body.includes("treatments_required")) return needServices;
  try {
    const parsed = JSON.parse(body) as { message?: string };
    if (parsed.message?.includes("treatments_required")) return needServices;
    return parsed.message || fallback;
  } catch {
    return fallback;
  }
}