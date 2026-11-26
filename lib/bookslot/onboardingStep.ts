export const ONBOARDING_STEP_KEY = "bookslot.onboarding.step";
export const ONBOARDING_TOTAL_STEPS = 4;

export function initialOnboardingStep(workspaceId: string | null | undefined, storedStep: number): number {
  if (!workspaceId) return 1;
  return storedStep;
}

export function shouldRedirectPublishedOnboarding(workspace: { published?: boolean } | null | undefined): boolean {
  void workspace;
  return false;
}

export function readOnboardingUiStep(): number {
  if (typeof window === "undefined") return 1;
  const raw = window.localStorage.getItem(ONBOARDING_STEP_KEY);
  const n = raw ? Number.parseInt(raw, 10) : 1;
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(ONBOARDING_TOTAL_STEPS, n);
}

export function writeOnboardingUiStep(step: number) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ONBOARDING_STEP_KEY, String(step));
}

export function clearOnboardingUiStep() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ONBOARDING_STEP_KEY);
}
