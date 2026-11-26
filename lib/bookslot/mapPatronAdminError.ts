export function mapPatronAdminError(raw: string, copy: { patronExists: string }): string {
  if (raw.includes("patron_exists")) return copy.patronExists;
  return raw;
}
