export function formatPatronDisplayName(givenName: string, familyName?: string | null): string {
  return [givenName, familyName]
    .map((part) => part?.trim() ?? "")
    .filter(Boolean)
    .join(" ");
}
