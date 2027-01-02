export const COPY_SCROLL_OVERFLOW_PX = 8;
export const COPY_SCROLL_END_PX = 8;

const WHEEL_LINE_HEIGHT_PX = 16;
const WHEEL_DELTA_MODE_LINE = 1;
const WHEEL_DELTA_MODE_PAGE = 2;

export function copyScrollOverflowState(
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
): { overflow: boolean; atEnd: boolean } {
  const overflow = scrollHeight - clientHeight > COPY_SCROLL_OVERFLOW_PX;
  const atEnd = !overflow || scrollTop + clientHeight >= scrollHeight - COPY_SCROLL_END_PX;
  return { overflow, atEnd };
}

export function copyScrollCanConsumeWheel(
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
  deltaY: number,
): boolean {
  if (deltaY === 0) return false;
  const { overflow, atEnd } = copyScrollOverflowState(scrollTop, clientHeight, scrollHeight);
  if (!overflow) return false;
  if (deltaY > 0) return !atEnd;
  return scrollTop > COPY_SCROLL_END_PX;
}

export function wheelDeltaYPx(deltaY: number, deltaMode: number, pageHeightPx: number): number {
  if (deltaMode === WHEEL_DELTA_MODE_LINE) return deltaY * WHEEL_LINE_HEIGHT_PX;
  if (deltaMode === WHEEL_DELTA_MODE_PAGE) return deltaY * pageHeightPx;
  return deltaY;
}
