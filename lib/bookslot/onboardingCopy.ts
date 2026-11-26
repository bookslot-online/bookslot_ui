import type { RetranslatePolicy, WorkspaceAdminDto } from "./workspaceAdminApi";

const ONBOARDING_RETRANSLATE_POLICY: RetranslatePolicy = "REPLACE_AUTO";

export function onboardingBrandPatch(
  locale: string,
  name: string,
  tagline: string,
  about: string,
): Partial<WorkspaceAdminDto> {
  const sourceLocale = locale.trim() || "uk";
  const title = name.trim();
  return {
    sourceLocale,
    titlesByLocale: { [sourceLocale]: title },
    taglineByLocale: { [sourceLocale]: tagline.trim() },
    aboutByLocale: { [sourceLocale]: about.trim() },
    retranslatePolicy: ONBOARDING_RETRANSLATE_POLICY,
  };
}
