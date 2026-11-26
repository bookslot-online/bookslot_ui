import {
  isCompleteOnboardingTreatment,
  type OnboardingTreatmentDraft,
} from "./onboardingTreatments";

export const ONBOARDING_DRAFT_KEY = "bookslot.onboarding.draft";

export type OnboardingFieldDraft = {
  displayName: string;
  rawLabel: string;
  treatments: OnboardingTreatmentDraft[];
};

export function onboardingDraftStorageKey(owner?: string | null): string {
  const id = owner?.trim().toLowerCase();
  return id ? `${ONBOARDING_DRAFT_KEY}.${id}` : ONBOARDING_DRAFT_KEY;
}

export function shouldPersistOnboardingDraft(input: {
  ready: boolean;
  published?: boolean;
  publishedOk?: boolean;
  liveUrl?: string | null;
}): boolean {
  if (!input.ready) return false;
  if (input.published) return false;
  if (input.publishedOk) return false;
  if (input.liveUrl) return false;
  return true;
}

export function mergeOnboardingDraftTreatments(
  local: OnboardingTreatmentDraft[],
  server: OnboardingTreatmentDraft[],
): OnboardingTreatmentDraft[] {
  if (server.length > 0) return server;
  if (local.filter(isCompleteOnboardingTreatment).length > 0) return local;
  if (server.length === 0 && local.length > 0) return local;
  return server;
}

export function resolveOnboardingDraftRestore(input: {
  draft: OnboardingFieldDraft | null;
  hasWorkspace: boolean;
  workspaceTitle: string;
  hostLocked: boolean;
  serverTreatments: OnboardingTreatmentDraft[];
  published?: boolean;
}): {
  displayName?: string;
  rawLabel?: string;
  treatments: OnboardingTreatmentDraft[];
} {
  const serverTreatments = input.serverTreatments;
  if (!input.draft || input.published) {
    return { treatments: serverTreatments };
  }
  const restored: {
    displayName?: string;
    rawLabel?: string;
    treatments: OnboardingTreatmentDraft[];
  } = {
    treatments: mergeOnboardingDraftTreatments(input.draft.treatments, serverTreatments),
  };
  if (input.draft.displayName && (!input.hasWorkspace || !input.workspaceTitle.trim())) {
    restored.displayName = input.draft.displayName;
  }
  if (input.draft.rawLabel && !input.hostLocked) {
    restored.rawLabel = input.draft.rawLabel;
  }
  return restored;
}

function emptyDraft(): OnboardingFieldDraft {
  return { displayName: "", rawLabel: "", treatments: [] };
}

function parseDraft(raw: string | null): OnboardingFieldDraft | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<OnboardingFieldDraft>;
    return {
      displayName: typeof parsed.displayName === "string" ? parsed.displayName : "",
      rawLabel: typeof parsed.rawLabel === "string" ? parsed.rawLabel : "",
      treatments: Array.isArray(parsed.treatments) ? parsed.treatments : [],
    };
  } catch {
    return emptyDraft();
  }
}

export function writeOnboardingDraft(draft: OnboardingFieldDraft, owner?: string | null) {
  if (typeof window === "undefined") return;
  const key = onboardingDraftStorageKey(owner);
  window.localStorage.setItem(
    key,
    JSON.stringify({
      displayName: draft.displayName,
      rawLabel: draft.rawLabel,
      treatments: draft.treatments,
    }),
  );
  if (key !== ONBOARDING_DRAFT_KEY) {
    window.localStorage.removeItem(ONBOARDING_DRAFT_KEY);
  }
}

export function readOnboardingDraft(owner?: string | null): OnboardingFieldDraft | null {
  if (typeof window === "undefined") return null;
  const key = onboardingDraftStorageKey(owner);
  const namespaced = parseDraft(window.localStorage.getItem(key));
  if (namespaced) return namespaced;
  if (key === ONBOARDING_DRAFT_KEY) return null;
  return null;
}

export function clearOnboardingDraft() {
  if (typeof window === "undefined") return;
  const keys: string[] = [];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key === ONBOARDING_DRAFT_KEY || (key && key.startsWith(`${ONBOARDING_DRAFT_KEY}.`))) {
      keys.push(key);
    }
  }
  for (const key of keys) window.localStorage.removeItem(key);
}
