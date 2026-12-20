export const PUBLIC_ENV_ALLOWLIST = [
  "NEXT_PUBLIC_API_BASE_URL",
  "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY",
  "NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN",
  "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
] as const;

export function isPublicEnvName(name: string): boolean {
  return (PUBLIC_ENV_ALLOWLIST as readonly string[]).includes(name);
}
