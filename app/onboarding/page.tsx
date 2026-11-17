import { redirect } from "next/navigation";

export const instant = false;

export default function OnboardingStubPage() {
  redirect("/auth/register?next=/onboarding");
}
