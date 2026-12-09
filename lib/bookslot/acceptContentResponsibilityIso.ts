export function acceptContentResponsibilityIso(
  accepted: boolean,
  now: () => string = () => new Date().toISOString(),
): string | null {
  if (!accepted) return null;
  return now();
}
