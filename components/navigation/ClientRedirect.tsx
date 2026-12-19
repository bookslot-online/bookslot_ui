"use client";

import { useEffect } from "react";
import { navigateDocument } from "@/lib/admin/adminDocumentNav";

/** Client replace avoids the `#__next-page-redirect` meta that `redirect()` inserts. */
export function ClientRedirect({ href }: { href: string }) {
  useEffect(() => {
    navigateDocument(href, "replace");
  }, [href]);
  return null;
}
