import { useEffect, useState } from "react";

/** False on SSR and the hydration pass so client HTML matches the server. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);
  return hydrated;
}
