export const PICKER_SHEET_MAX_WIDTH_PX = 639;
export const PICKER_EDGE_GAP_PX = 8;

export function usesPickerSheet(viewportWidth: number): boolean {
  return viewportWidth <= PICKER_SHEET_MAX_WIDTH_PX;
}

type PortalTrigger = { closest: (selector: string) => unknown } | null;

export function pickerPortalRoot<T>(trigger: PortalTrigger, fallback: T): T {
  const dialog = trigger?.closest("dialog");
  return (dialog as T | null | undefined) ?? fallback;
}

export function placePickerPopover(
  triggerBox: { top: number; bottom: number; left: number; right: number },
  size: { width: number; height: number },
  viewport: { width: number; height: number },
  gap = PICKER_EDGE_GAP_PX,
): { top: number; left: number } {
  const left = Math.min(Math.max(gap, triggerBox.right - size.width), viewport.width - size.width - gap);
  let top = triggerBox.bottom + gap;
  if (top + size.height > viewport.height - gap) {
    top = Math.max(gap, triggerBox.top - size.height - gap);
  }
  return { top, left };
}
