export function shouldGuardInAppHref(
  href: string | null | undefined,
  currentPath: string,
  currentSearch: string,
  origin: string,
): string | null {
  if (!href || href.startsWith("#") || href.startsWith("javascript:")) return null;
  let url: URL;
  try {
    url = new URL(href, origin);
  } catch {
    return null;
  }
  if (url.origin !== origin) return null;
  if (url.pathname === currentPath && url.search === currentSearch) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}
