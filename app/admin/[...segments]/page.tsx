import { notFound } from "next/navigation";
import { ADMIN_NAV } from "@/lib/admin/nav";
import { AdminModulePlaceholder } from "@/components/admin/AdminModulePlaceholder";

type Props = { params: Promise<{ segments?: string[] }> };

export default async function AdminModulePage({ params }: Props) {
  const { segments = [] } = await params;
  const href = `/admin/${segments.join("/")}`;
  const item = ADMIN_NAV.find((n) => n.href === href);
  if (!item) notFound();
  return <AdminModulePlaceholder title={item.label} />;
}