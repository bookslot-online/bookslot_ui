export type ClaimOutcome = "unclaimed" | "expired" | "claimed" | "already_owned" | "invalid";

export function fillClaimTemplate(
  template: string,
  vars: { title?: string; host?: string; date?: string },
): string {
  return template
    .replaceAll("{title}", vars.title ?? "")
    .replaceAll("{host}", vars.host ?? "")
    .replaceAll("{date}", vars.date ?? "");
}

export function claimOutcomeFromPublicStatus(status: string | null | undefined): ClaimOutcome {
  const s = (status ?? "").trim().toUpperCase();
  if (s === "UNCLAIMED") return "unclaimed";
  if (s === "EXPIRED") return "expired";
  if (s === "CLAIMED") return "claimed";
  return "invalid";
}

export function shouldAttemptClaim(status: string | null | undefined, hasSession: boolean): boolean {
  if (!hasSession) return false;
  return claimOutcomeFromPublicStatus(status) === "claimed";
}

export function claimOutcomeFromApiError(
  errorCode: string | undefined,
  httpStatus: number,
  message: string | undefined,
): ClaimOutcome {
  const raw = `${errorCode ?? ""} ${message ?? ""}`.toLowerCase();
  if (raw.includes("content_responsibility_required")) return "unclaimed";
  if (raw.includes("token_expired")) return "expired";
  if (raw.includes("token_invalid")) return "invalid";
  if (raw.includes("workspace_already_exists") || raw.includes("claim_forbidden")) return "already_owned";
  if (raw.includes("already_claimed")) return "claimed";
  if (httpStatus === 409) return "claimed";
  if (httpStatus === 403) return "already_owned";
  if (httpStatus === 400) return "invalid";
  return "invalid";
}
