export type SavedResultPhoto = {
  id: string;
  kind: "saved";
  path: string;
};

export type QueuedResultPhoto = {
  id: string;
  kind: "queued";
  file: File;
  previewUrl: string;
};

export type ResultPhotoItem = SavedResultPhoto | QueuedResultPhoto;

export function arrayMove<T>(items: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) {
    return items;
  }
  const next = items.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function photosFromSavedPaths(paths: string[]): ResultPhotoItem[] {
  return paths.map((path) => ({ id: path, kind: "saved", path }));
}

export function queuedPhotoFromFile(file: File): QueuedResultPhoto {
  const nonce =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${file.name}-${file.size}-${file.lastModified}`;
  return {
    id: `queued:${nonce}`,
    kind: "queued",
    file,
    previewUrl: URL.createObjectURL(file),
  };
}

export function revokeQueuedPreviews(items: ResultPhotoItem[]): void {
  for (const item of items) {
    if (item.kind === "queued") URL.revokeObjectURL(item.previewUrl);
  }
}

export function mergeResultPhotoPaths(
  items: Array<{ kind: "saved" | "queued"; path?: string }>,
  uploadedPaths: string[],
): string[] {
  let queuedIndex = 0;
  const paths: string[] = [];
  for (const item of items) {
    if (item.kind === "saved") {
      if (item.path) paths.push(item.path);
      continue;
    }
    const uploaded = uploadedPaths[queuedIndex++];
    if (uploaded) paths.push(uploaded);
  }
  return paths;
}

export function samePhotoOrder(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((path, index) => path === b[index]);
}
