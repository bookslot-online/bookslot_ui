export function isPlausiblePhone(raw: string): boolean {
  const digits = raw.replace(/[\s()-]/g, "");
  return /^\+?[0-9]{8,15}$/.test(digits);
}
