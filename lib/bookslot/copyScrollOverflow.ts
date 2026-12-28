export const COPY_SCROLL_OVERFLOW_PX = 8;
export const COPY_SCROLL_END_PX = 8;

export function copyScrollOverflowState(
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
): { overflow: boolean; atEnd: boolean } {
  const overflow = scrollHeight - clientHeight > COPY_SCROLL_OVERFLOW_PX;
  const atEnd = !overflow || scrollTop + clientHeight >= scrollHeight - COPY_SCROLL_END_PX;
  return { overflow, atEnd };
}
