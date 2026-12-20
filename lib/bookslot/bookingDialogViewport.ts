export const KEYBOARD_OPEN_PX = 24;
export const KEYBOARD_CLOSE_PX = 16;

export type BookingDialogViewportInput = {
  layoutWidth: number;
  layoutHeight: number;
  visualOffsetTop: number;
  visualOffsetLeft: number;
  visualWidth: number;
  visualHeight: number;
  keyboardWasOpen: boolean;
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

export function bookingDialogViewportFrame(
  input: BookingDialogViewportInput,
): BookingDialogViewportFrame {
  const top = Math.round(input.visualOffsetTop);
  const left = Math.round(input.visualOffsetLeft);
  const width = Math.round(input.visualWidth);
  const height = Math.round(input.visualHeight);
  const inset = keyboardInsetPx(input.layoutHeight, input.visualHeight, input.visualOffsetTop);
  const keyboardOpen = input.keyboardWasOpen
    ? inset > KEYBOARD_CLOSE_PX
    : inset > KEYBOARD_OPEN_PX;
  return { top, left, width, height, keyboardOpen };
}

export function shouldResetDocumentScroll(scrollX: number, scrollY: number): boolean {
  return scrollX !== 0 || scrollY !== 0;
}
