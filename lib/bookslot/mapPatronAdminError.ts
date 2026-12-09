export function mapPatronAdminError(
  raw: string,
  copy: { patronExists: string; clientConsent: string },
): string {
  if (raw.includes("patron_exists")) return copy.patronExists;
  if (raw.includes("staff_consent_required")) return copy.clientConsent;
  return raw;
}
