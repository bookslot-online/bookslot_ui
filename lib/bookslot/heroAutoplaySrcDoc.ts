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
  objectPosition,
  loop,
}: {
  src: string;
  objectFit?: "contain" | "cover";
  objectPosition?: string;
  loop?: boolean;
}): string {
  const fit = objectFit === "cover" ? "cover" : "contain";
  const position = objectPosition ? `object-position:${escapeHtmlAttr(objectPosition)};` : "";
  const loopAttr = loop ? " loop" : "";
  return `<video muted autoplay playsinline webkit-playsinline preload="auto" disableremoteplayback controlslist="nofullscreen nodownload noremoteplayback"${loopAttr} src="${escapeHtmlAttr(src)}" style="width:100%;height:100%;object-fit:${fit};${position}display:block"></video>`;
}
