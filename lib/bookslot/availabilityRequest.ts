import type { HostLabelAvailabilityDto } from "./onboardingApi";

export type AvailabilityView =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "result"; dto: HostLabelAvailabilityDto }
  | { kind: "fetchError" };

export function shouldApplyAvailabilityResult(opts: {
  requestedLabel: string;
  currentLabel: string;
  aborted: boolean;
}): boolean {
  return !opts.aborted && opts.requestedLabel === opts.currentLabel;
}

export function isAbortError(err: unknown): boolean {
  return Boolean(err && typeof err === "object" && "name" in err && (err as { name: string }).name === "AbortError");
}

export function resolveAvailabilityView(opts: {
  valid: boolean;
  ownLabel: boolean;
  sanitized: string;
  remote: { label: string; dto: HostLabelAvailabilityDto } | null;
  fetchErrorLabel: string | null;
}): AvailabilityView {
  if (!opts.valid) return { kind: "idle" };
  if (opts.ownLabel) return { kind: "result", dto: { available: true, reason: "ok" } };
  if (opts.fetchErrorLabel === opts.sanitized) return { kind: "fetchError" };
  if (opts.remote?.label === opts.sanitized) return { kind: "result", dto: opts.remote.dto };
  return { kind: "checking" };
}
