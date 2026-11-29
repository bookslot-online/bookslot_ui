import { redirect } from "next/navigation";
import { platformStudioHref } from "@/lib/bookslot/platformSupportWorkspace";

export default async function EditPlatformSiteRedirect({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  redirect(platformStudioHref(workspaceId));
}