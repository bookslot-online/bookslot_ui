export type BookingDialogViewportInput = {
  layoutWidth: number;
  layoutHeight: number;
  visualOffsetTop: number;
  visualOffsetLeft: number;
  visualWidth: number;
  visualHeight: number;
  fieldFocused: boolean;
};

export type BookingDialogViewportFrame = {
  top: number;
  left: number;
  width: number;
  height: number;
  keyboardOpen: boolean;
};

export function keyboardInsetPx(
  layoutHeight: number,
  visualHeight: number,
  visualOffsetTop: number,
): number {
  return Math.max(0, layoutHeight - visualHeight - visualOffsetTop);
}

/**
 * Overlay stays on the layout viewport. Keyboard mode is focus, not visualViewport
 * animation frames — those are what made the card shake and crawl.
 */
export function bookingDialogViewportFrame(
  input: BookingDialogViewportInput,
): BookingDialogViewportFrame {
  return {
    top: 0,
    left: 0,
    width: Math.round(input.layoutWidth),
    height: Math.round(input.layoutHeight),
    keyboardOpen: input.fieldFocused,
  };
}

export function shouldResetDocumentScroll(scrollX: number, scrollY: number): boolean {
  return scrollX !== 0 || scrollY !== 0;
}

export function shouldResetIosZoomAfterKeyboard(bookingDialogOpen: boolean): boolean {
  return !bookingDialogOpen;
}

export function isBookingDialogTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.matches(
    'input:not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]',
  );
}
