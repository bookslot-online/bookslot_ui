/** Path + query for auth `next=` (deep links keep `?event=&at=&filter=`). */
export function loginNextPath(pathname: string, search: string): string {
  if (!search || search === "?") return pathname;
  const raw = search.startsWith("?") ? search : `?${search}`;
  const decoded = raw.includes("%")
    ? (() => {
        try {
          return decodeURIComponent(raw);
        } catch {
          return raw;
        }
      })()
    : raw;
  return `${pathname}${decoded}`;
}
