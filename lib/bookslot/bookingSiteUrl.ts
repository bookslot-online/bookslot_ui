export function bookingSiteOrigin(): string {
  return process.env.NEXT_PUBLIC_PLATFORM_ROOT_DOMAIN ?? process.env.PLATFORM_ROOT_DOMAIN ?? "bookslot.online";
}

export function bookingSiteUrl(hostLabel: string): string {
  return `https://${hostLabel}.${bookingSiteOrigin()}`;
}
