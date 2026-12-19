"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Client replace avoids the `#__next-page-redirect` meta that `redirect()` inserts. */
export function ClientRedirect({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(href);
  }, [href, router]);
  return null;
}
