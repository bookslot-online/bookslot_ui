export const ONBOARDING_STEP_KEY = "bookslot.onboarding.step";

export function readOnboardingUiStep(): number {
  if (typeof window === "undefined") return 1;
  const raw = window.localStorage.getItem(ONBOARDING_STEP_KEY);
  const n = raw ? Number.parseInt(raw, 10) : 1;
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(6, n);
}

export function writeOnboardingUiStep(step: number) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ONBOARDING_STEP_KEY, String(step));
}
