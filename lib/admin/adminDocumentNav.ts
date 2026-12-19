export function shouldUseDocumentNavigation(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}
