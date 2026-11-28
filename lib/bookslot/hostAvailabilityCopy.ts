import type { HostLabelAvailabilityReason } from "./onboardingApi";

export function hostAvailabilityLine(template: string, label: string): string {
  return template.replaceAll("{label}", label);
}

export function canCreateHost(opts: {
  valid: boolean;
  checking: boolean;
  reason: HostLabelAvailabilityReason | null;
}): boolean {
  return opts.valid && !opts.checking && opts.reason === "ok";
}
