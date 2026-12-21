export type TabIconLink = { href: string; type: string; sizes: string };

/**
 * Replaces tab icons once. Do not observe `document.head`: Next.js restores
 * layout metadata links, and a MutationObserver that deletes them loops until
 * the tab freezes (salon host and then any navigation in that tab).
 */
export function applyTabIcons(links: {
  png: TabIconLink;
  ico: TabIconLink;
  apple: TabIconLink;
}): void {
  upsertIcon("icon", links.png.href, links.png.type, links.png.sizes);
  upsertIcon("shortcut icon", links.ico.href, links.ico.type, links.ico.sizes);
  upsertIcon("apple-touch-icon", links.apple.href, links.apple.type, links.apple.sizes);
}

export function upsertIcon(rel: string, href: string, type: string, sizes: string): void {
  const current = [...document.querySelectorAll<HTMLLinkElement>(`link[rel='${rel}']`)];
  const keep = current.find((el) => el.getAttribute("href") === href && el.getAttribute("type") === type);
  for (const el of current) {
    if (el !== keep) el.remove();
  }
  if (keep) {
    if (keep.getAttribute("sizes") !== sizes) keep.setAttribute("sizes", sizes);
    return;
  }
  const link = document.createElement("link");
  link.rel = rel;
  link.type = type;
  link.setAttribute("href", href);
  link.setAttribute("sizes", sizes);
  document.head.appendChild(link);
}
