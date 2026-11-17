import { ApiRequestError } from "@/lib/api";

function extractCode(err: unknown): string {
  if (!(err instanceof ApiRequestError)) return "";
  const body = err.message;
  try {
    const parsed = JSON.parse(body) as { error?: string; message?: string; reason?: string };
    return [parsed.error, parsed.reason, parsed.message, body].filter(Boolean).join(" ");
  } catch {
    return body;
  }
}

export function isWorkspaceAlreadyExistsError(err: unknown): boolean {
  return extractCode(err).includes("workspace_already_exists");
}

export function isHostLabelTakenError(err: unknown): boolean {
  const code = extractCode(err);
  if (code.includes("workspace_already_exists")) return false;
  return code.includes("host_label_taken");
}
