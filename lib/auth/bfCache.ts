/** bfcache restores a logged-in admin snapshot after Вийти; force a real request. */
export function reloadIfRestoredFromBfCache(
  persisted: boolean,
  reload: () => void = () => window.location.reload(),
): void {
  if (!persisted) return;
  reload();
}
