export type DocumentNavMode = "assign" | "replace";

export type DocumentNavLocation = {
  assign(url: string): void;
  replace(url: string): void;
};

export function shouldUseDocumentNavigation(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}

export function navigateDocument(
  href: string,
  mode: DocumentNavMode = "assign",
  location: DocumentNavLocation = window.location,
): void {
  if (mode === "replace") {
    location.replace(href);
    return;
  }
  location.assign(href);
}
