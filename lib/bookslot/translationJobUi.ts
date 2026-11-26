const DISMISSED_PREFIX = "bookslot.translationJob.dismissed:";

export function translationJobDismissedKey(workspaceId: string): string {
  return `${DISMISSED_PREFIX}${workspaceId}`;
}

export function shouldAttachTranslationJobDialog(
  status: string | null | undefined,
  dismissed: boolean,
): boolean {
  return status === "RUNNING" && !dismissed;
}

export function readTranslationJobDismissed(workspaceId: string): boolean {
  if (typeof window === "undefined" || !workspaceId) return false;
  try {
    return window.sessionStorage.getItem(translationJobDismissedKey(workspaceId)) === "1";
  } catch {
    return false;
  }
}

export function writeTranslationJobDismissed(workspaceId: string, dismissed: boolean): void {
  if (typeof window === "undefined" || !workspaceId) return;
  try {
    const key = translationJobDismissedKey(workspaceId);
    if (dismissed) window.sessionStorage.setItem(key, "1");
    else window.sessionStorage.removeItem(key);
  } catch {
    /* sessionStorage blocked */
  }
}
