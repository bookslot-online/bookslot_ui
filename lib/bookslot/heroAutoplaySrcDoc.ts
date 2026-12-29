function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Parser-owned muted autoplay markup for the **parent** document.
 * Must stay a real `<video>` (not an iframe srcDoc): Chromium only grants
 * muted autoplay without a gesture when the element is inserted by the HTML
 * parser and React does not replace that node later.
 */
export function heroAutoplaySrcDoc({
  src,
  objectFit = "contain",
  loop,
  autoplay = true,
}: {
  src: string;
  objectFit?: "contain" | "cover";
  loop?: boolean;
  autoplay?: boolean;
}): string {
  const fitClass = objectFit === "cover" ? "hero-autoplay-video hero-autoplay-video--cover" : "hero-autoplay-video";
  const loopAttr = loop ? " loop" : "";
  const autoplayAttr = autoplay ? " autoplay" : "";
  return `<video class="${fitClass}" muted${autoplayAttr} playsinline webkit-playsinline preload="auto" disableremoteplayback controlslist="nofullscreen nodownload noremoteplayback"${loopAttr} src="${escapeHtmlAttr(src)}"></video>`;
}
