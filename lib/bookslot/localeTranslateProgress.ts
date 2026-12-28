export function interpolateLocaleTranslateCopy(
  template: string,
  vars: { locale?: string; seconds?: number },
): string {
  let out = template;
  if (vars.locale != null) {
    out = out.replaceAll("{locale}", vars.locale);
  }
  if (vars.seconds != null) {
    out = out.replaceAll("{seconds}", String(Math.max(0, Math.floor(vars.seconds))));
  }
  return out;
}
