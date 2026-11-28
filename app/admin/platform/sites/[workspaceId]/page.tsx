"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { platformStudioHref } from "@/lib/bookslot/platformSupportWorkspace";

export default function EditPlatformSiteRedirect() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const router = useRouter();
  useEffect(() => {
    router.replace(platformStudioHref(workspaceId));
  }, [router, workspaceId]);
  return null;
}
