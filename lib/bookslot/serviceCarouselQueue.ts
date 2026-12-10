import { isHeroVideo } from "./assetUrl";

function queuedVideoIndex(paths: string[], current: number, direction: 1 | -1): number | null {
  if (!paths.length) return null;
  const count = paths.length;
  const start = ((current % count) + count) % count;
  for (let step = 1; step < count; step++) {
    const index = ((start + direction * step) % count + count) % count;
    if (isHeroVideo(paths[index] ?? "")) return index;
  }
  return null;
}

/** Next video after `current`, wrapping, skipping photos. Null if none other exists. */
export function nextQueuedVideoIndex(paths: string[], current: number): number | null {
  return queuedVideoIndex(paths, current, 1);
}

/** Previous video before `current`, wrapping, skipping photos. */
export function previousQueuedVideoIndex(paths: string[], current: number): number | null {
  return queuedVideoIndex(paths, current, -1);
}

export function warmedVideoIndexes(paths: string[], current: number): number[] {
  const next = nextQueuedVideoIndex(paths, current);
  const previous = previousQueuedVideoIndex(paths, current);
  return [...new Set([next, previous].filter((index): index is number => index != null))];
}
