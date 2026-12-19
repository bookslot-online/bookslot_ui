import { ClientRedirect } from "@/components/navigation/ClientRedirect";
import { platformStudioHref } from "@/lib/bookslot/platformSupportWorkspace";

export default async function EditPlatformSiteRedirect({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  return <ClientRedirect href={platformStudioHref(workspaceId)} />;
}
