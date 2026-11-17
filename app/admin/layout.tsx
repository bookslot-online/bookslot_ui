import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminLoadingFallback } from "@/components/admin/AdminLoadingFallback";

export const instant = false;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminLoadingFallback />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}