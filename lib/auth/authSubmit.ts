export type AuthSubmitPhase = "idle" | "pending" | "success" | "error";

export type AuthSubmitLabels = {
  idle: string;
  pending: string;
  success: string;
  error: string;
};

export function authSubmitCopy(phase: AuthSubmitPhase, labels: AuthSubmitLabels): string {
  if (phase === "pending") return labels.pending;
  if (phase === "success") return labels.success;
  if (phase === "error") return labels.error;
  return labels.idle;
}

export function authSubmitHoldMs(reducedMotion: boolean): number {
  return reducedMotion ? 0 : 520;
}

export function isUnreachableLoginFailure(err: unknown, status?: number): boolean {
  if (typeof status === "number" && status >= 500) return true;
  if (err instanceof DOMException && (err.name === "TimeoutError" || err.name === "AbortError")) {
    return true;
  }
  if (err instanceof TypeError) return true;
  return false;
}
