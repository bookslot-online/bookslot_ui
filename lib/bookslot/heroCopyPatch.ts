export function heroCopyPatchEchoed(
  response: { heroCopyX?: number; heroCopyY?: number },
  _sent: { x: number; y: number },
): boolean {
  return typeof response.heroCopyX === "number" && typeof response.heroCopyY === "number";
}
