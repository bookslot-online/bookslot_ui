export const LEGAL_PATHS = [
  "/privacy",
  "/terms",
  "/cookies",
  "/refund",
  "/licenses",
  "/report",
] as const;

export function isLegalPath(pathname: string): boolean {
  return LEGAL_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
